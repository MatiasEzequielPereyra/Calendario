-- Ejecutar en Supabase SQL Editor.
-- Agrega el horario a las reservas existentes.
ALTER TABLE public.reservas
ADD COLUMN IF NOT EXISTS horario text;

-- Opcional pero recomendado: limitar los valores permitidos.
ALTER TABLE public.reservas
DROP CONSTRAINT IF EXISTS reservas_horario_check;

ALTER TABLE public.reservas
ADD CONSTRAINT reservas_horario_check
CHECK (horario IS NULL OR horario IN ('10:00-17:00', '22:00-05:00'));

-- Evita dos reservas del mismo horario en la misma fecha.
CREATE UNIQUE INDEX IF NOT EXISTS reservas_fecha_horario_unique
ON public.reservas (fecha, horario)
WHERE horario IS NOT NULL;
