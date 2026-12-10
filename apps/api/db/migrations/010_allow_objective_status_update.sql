BEGIN;

GRANT UPDATE (status)
ON TABLE public.objectives
TO task_rain_app;

COMMIT;