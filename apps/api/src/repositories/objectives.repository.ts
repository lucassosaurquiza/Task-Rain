import { pool } from "../db.js";
import type { CreateObjectiveData } from "../validation/objective.js";
import type { PoolClient } from "pg";

export async function listObjectives() {
  const result = await pool.query(`
    SELECT
      id,
      title,
      success_criterion AS "successCriterion",
      period,
      status,
      motivation,
      reward,
      to_char(target_date, 'YYYY-MM-DD') AS "targetDate",
      created_at AS "createdAt"
    FROM public.objectives
    ORDER BY created_at DESC, id DESC
  `);

  return result.rows;
}

export async function createObjective(data: CreateObjectiveData) {
  const result = await pool.query(
    `INSERT INTO public.objectives (
       title, success_criterion, period,
       motivation, reward, target_date
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING
       id,
       title,
       success_criterion AS "successCriterion",
       period,
       status,
       motivation,
       reward,
       to_char(target_date, 'YYYY-MM-DD') AS "targetDate",
       created_at AS "createdAt"`,
    [
      data.title,
      data.successCriterion,
      data.period,
      data.motivation,
      data.reward,
      data.targetDate,
    ],
  );

  return result.rows[0];
}

export async function completeObjectiveIfReady(
  client: PoolClient,
  objectiveId: string,
): Promise<boolean> {
  await client.query(
    `SELECT id
     FROM public.objectives
     WHERE id = $1
     FOR UPDATE`,
    [objectiveId],
  );

  const result = await client.query(
    `UPDATE public.objectives AS o
     SET status = 'achieved'
     WHERE o.id = $1
       AND o.status = 'in_progress'
       AND EXISTS (
         SELECT 1
         FROM public.tasks AS t
         WHERE t.objective_id = o.id
       )
       AND NOT EXISTS (
         SELECT 1
         FROM public.tasks AS t
         WHERE t.objective_id = o.id
           AND t.completed_at IS NULL
       )`,
    [objectiveId],
  );

  return result.rowCount === 1;
}
