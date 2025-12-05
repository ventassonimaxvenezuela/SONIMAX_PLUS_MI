create table usuarios (
  id uuid primary key default uuid_generate_v4(),
  rif_cedula varchar(20) not null,
  razon_social varchar(100) not null,
  email varchar(100) not null unique,
  telefono varchar(30),
  direccion text,
  ciudad varchar(50),
  tipo_usuario varchar(20) default 'detal', -- 'master', 'mayorista', 'detal'
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Relacionar con auth.users si usas el sistema de autenticación de Supabase
alter table usuarios add column auth_user_id uuid references auth.users(id);

-- Índice para búsquedas rápidas
create index idx_usuarios_tipo_usuario on usuarios(tipo_usuario);


create or replace function delete_user(uid uuid)
returns void
language plpgsql
security definer
as $$
begin
  delete from auth.users where id = uid;
end;
$$;

grant execute on function delete_user(uuid) to anon, authenticated, service_role;

create or replace function select_user(emailtofind varchar(120))
returns table (
  id uuid,
  email varchar
)
language plpgsql
security definer
as $$
begin
  return query
    select auth.users.id, auth.users.email from auth.users where auth.users.email = emailtofind limit 1;
end;
$$;

grant execute on function  select_user(varchar(120)) to anon, authenticated, service_role;

-- Enable RLS on usuarios
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- Policies for usuarios
CREATE POLICY "Authenticated users can view all usuarios"
  ON usuarios
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert their own usuarios"
  ON usuarios
  FOR INSERT
  TO authenticated
  WITH CHECK (auth_user_id = auth.uid());

CREATE POLICY "Authenticated users can update their own usuarios"
  ON usuarios
  FOR UPDATE
  TO authenticated
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());