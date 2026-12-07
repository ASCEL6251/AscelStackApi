-- Website (ascelstack.com) data in the shared AscelStack database.
--
-- * Tables live in the "web" schema. It is not exposed through the Supabase Data API and the anon/authenticated
--   roles get no access, so the public anon key can never read it.
-- * The website server connects as the dedicated login role "ascel_web" (password set out of band, never in git).
--   It can use only the web schema, read selected workspace records for the admin panel, and nothing else.
-- * Website quotation requests become CRM leads, and website pricing feeds the workspace service catalogue,
--   through the triggers at the end of this file.

CREATE SCHEMA "web";

CREATE TABLE "web"."activity_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"business_id" uuid,
	"activity_type" varchar(100) NOT NULL,
	"description" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."admin_activity_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"admin_email" varchar(255) NOT NULL,
	"action" varchar(100) NOT NULL,
	"target_type" varchar(50) NOT NULL,
	"target_id" varchar(255),
	"description" text NOT NULL,
	"details" jsonb,
	"ip_address" varchar(100),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."agreement_audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agreement_id" uuid NOT NULL,
	"action" varchar(100) NOT NULL,
	"performed_by" varchar(255) NOT NULL,
	"role" varchar(50) NOT NULL,
	"description" text NOT NULL,
	"details" jsonb,
	"ip_address" varchar(100),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."agreement_signatures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agreement_id" uuid NOT NULL,
	"signer_role" varchar(50) NOT NULL,
	"signer_name" varchar(255) NOT NULL,
	"signer_email" varchar(255) NOT NULL,
	"signer_title" varchar(255),
	"signature_type" varchar(50) DEFAULT 'typed' NOT NULL,
	"signature_data" text NOT NULL,
	"ip_address" varchar(100),
	"user_agent" text,
	"consent_checked" boolean DEFAULT true NOT NULL,
	"signed_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."agreement_templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(50) NOT NULL,
	"name" varchar(255) NOT NULL,
	"category" varchar(100) NOT NULL,
	"description" text,
	"clauses" jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agreement_templates_code_unique" UNIQUE("code")
);

CREATE TABLE "web"."agreements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"agreement_number" varchar(100) NOT NULL,
	"secure_token" varchar(255) NOT NULL,
	"title" varchar(255) DEFAULT 'PROFESSIONAL SERVICE AGREEMENT' NOT NULL,
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"user_id" uuid,
	"business_id" uuid,
	"quotation_id" uuid,
	"template_id" uuid,
	"version" integer DEFAULT 1 NOT NULL,
	"is_immutable" boolean DEFAULT false NOT NULL,
	"provider_name" varchar(255) NOT NULL,
	"provider_logo" text DEFAULT '/brand/mark.svg' NOT NULL,
	"provider_address" text NOT NULL,
	"provider_email" varchar(255) NOT NULL,
	"provider_phone" varchar(100) NOT NULL,
	"provider_gstin" varchar(50),
	"provider_gstin_enabled" boolean DEFAULT false NOT NULL,
	"provider_signatory_name" varchar(255) DEFAULT 'Authorized Signatory' NOT NULL,
	"provider_signatory_title" varchar(255) DEFAULT 'Director / Legal Counsel' NOT NULL,
	"client_name" varchar(255) NOT NULL,
	"client_email" varchar(255) NOT NULL,
	"client_company" varchar(255),
	"client_address" text,
	"client_city" varchar(100),
	"client_state" varchar(100),
	"client_country" varchar(100) DEFAULT 'India',
	"client_phone" varchar(50),
	"client_gstin" varchar(50),
	"project_name" varchar(255) NOT NULL,
	"project_description" text,
	"scope_of_work" text,
	"deliverables" jsonb,
	"timeline" text,
	"milestones" jsonb,
	"currency" varchar(10) DEFAULT 'INR' NOT NULL,
	"total_amount" numeric(12, 2) DEFAULT '0.00' NOT NULL,
	"advance_amount" numeric(12, 2) DEFAULT '0.00',
	"advance_percentage" integer DEFAULT 50,
	"payment_schedule" text,
	"tax_percentage" numeric(5, 2) DEFAULT '0.00',
	"tax_amount" numeric(12, 2) DEFAULT '0.00',
	"clauses" jsonb NOT NULL,
	"valid_until" timestamp with time zone,
	"sent_at" timestamp with time zone,
	"viewed_at" timestamp with time zone,
	"client_signed_at" timestamp with time zone,
	"provider_signed_at" timestamp with time zone,
	"signed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "agreements_agreement_number_unique" UNIQUE("agreement_number"),
	CONSTRAINT "agreements_secure_token_unique" UNIQUE("secure_token")
);

CREATE TABLE "web"."businesses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_user_id" uuid NOT NULL,
	"business_name" varchar(255) NOT NULL,
	"business_type" varchar(100),
	"industry" varchar(100),
	"email" varchar(255),
	"phone" varchar(50),
	"website" varchar(255),
	"address" text,
	"city" varchar(100),
	"state" varchar(100),
	"country" varchar(100) DEFAULT 'India',
	"gstin" varchar(50),
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."company_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_legal_name" varchar(255) DEFAULT 'ASCELSTACK TECHNOLOGIES' NOT NULL,
	"company_brand_name" varchar(255) DEFAULT 'Ascelstack' NOT NULL,
	"registered_address" text DEFAULT 'Barabazar More, Sarakpara, Ranaghat, Nadia, West Bengal 741201, India' NOT NULL,
	"legal_email" varchar(255) DEFAULT 'legal@ascelstack.com' NOT NULL,
	"support_email" varchar(255) DEFAULT 'support@ascelstack.com' NOT NULL,
	"contact_phone" varchar(100) DEFAULT '+91 89428 41651 / +91 62947 13465' NOT NULL,
	"gstin" varchar(50),
	"gstin_enabled" boolean DEFAULT false NOT NULL,
	"logo_url" text DEFAULT '/brand/mark.svg' NOT NULL,
	"signatory_name" varchar(255) DEFAULT 'Authorized Signatory' NOT NULL,
	"signatory_title" varchar(255) DEFAULT 'Director / Legal Counsel' NOT NULL,
	"default_currency" varchar(10) DEFAULT 'INR' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."quotation_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quotation_id" uuid NOT NULL,
	"user_id" uuid,
	"admin_email" varchar(255) NOT NULL,
	"field_changed" varchar(100) NOT NULL,
	"previous_value" text,
	"new_value" text,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."quotations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quotation_number" varchar(50) NOT NULL,
	"user_id" uuid NOT NULL,
	"business_id" uuid,
	"project_title" varchar(255) NOT NULL,
	"project_description" text,
	"requirements" text,
	"attachments" jsonb DEFAULT '[]'::jsonb,
	"quotation_status" varchar(50) DEFAULT 'New Inquiry' NOT NULL,
	"payment_status" varchar(50) DEFAULT 'Not Required' NOT NULL,
	"payment_verified" boolean DEFAULT false NOT NULL,
	"payment_reference" varchar(255),
	"project_progress" integer DEFAULT 0 NOT NULL,
	"currency" varchar(10) DEFAULT 'INR' NOT NULL,
	"initial_estimated_cost" numeric(12, 2) DEFAULT '0',
	"final_quotation_amount" numeric(12, 2) DEFAULT '0',
	"additional_charges" numeric(12, 2) DEFAULT '0',
	"discount_amount" numeric(12, 2) DEFAULT '0',
	"tax_amount" numeric(12, 2) DEFAULT '0',
	"pricing_breakdown" jsonb DEFAULT '[]'::jsonb,
	"internal_notes" text,
	"customer_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "quotations_quotation_number_unique" UNIQUE("quotation_number")
);

CREATE TABLE "web"."service_pricing" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_code" varchar(50) NOT NULL,
	"service_id" uuid,
	"status" varchar(20) DEFAULT 'open' NOT NULL,
	"type" varchar(50) DEFAULT 'starting' NOT NULL,
	"small_price" numeric(12, 2),
	"small_text" varchar(255) DEFAULT '',
	"small_unit" varchar(255) DEFAULT '',
	"small_detail" text DEFAULT '',
	"mid_price" numeric(12, 2),
	"mid_text" varchar(255) DEFAULT '',
	"mid_unit" varchar(255) DEFAULT '',
	"mid_detail" text DEFAULT '',
	"billing" varchar(255) DEFAULT '',
	"market" varchar(500) DEFAULT '',
	"notes" text DEFAULT '',
	"packages" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_pricing_service_code_unique" UNIQUE("service_code")
);

CREATE TABLE "web"."service_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"business_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"quotation_id" uuid,
	"requirements" text,
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "web"."services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(50),
	"name" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"layer" varchar(50) NOT NULL,
	"discipline" varchar(100) NOT NULL,
	"availability_status" varchar(50) DEFAULT 'live' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "services_code_unique" UNIQUE("code"),
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);

CREATE TABLE "web"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clerk_user_id" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"full_name" varchar(255),
	"avatar_url" text,
	"role" varchar(50) DEFAULT 'customer',
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_clerk_user_id_unique" UNIQUE("clerk_user_id")
);

ALTER TABLE "web"."activity_logs" ADD CONSTRAINT "activity_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "web"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."activity_logs" ADD CONSTRAINT "activity_logs_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "web"."businesses"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."agreement_audit_logs" ADD CONSTRAINT "agreement_audit_logs_agreement_id_agreements_id_fk" FOREIGN KEY ("agreement_id") REFERENCES "web"."agreements"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."agreement_signatures" ADD CONSTRAINT "agreement_signatures_agreement_id_agreements_id_fk" FOREIGN KEY ("agreement_id") REFERENCES "web"."agreements"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."agreements" ADD CONSTRAINT "agreements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "web"."users"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."agreements" ADD CONSTRAINT "agreements_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "web"."businesses"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."agreements" ADD CONSTRAINT "agreements_quotation_id_quotations_id_fk" FOREIGN KEY ("quotation_id") REFERENCES "web"."quotations"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."agreements" ADD CONSTRAINT "agreements_template_id_agreement_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "web"."agreement_templates"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."businesses" ADD CONSTRAINT "businesses_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "web"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."quotation_history" ADD CONSTRAINT "quotation_history_quotation_id_quotations_id_fk" FOREIGN KEY ("quotation_id") REFERENCES "web"."quotations"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."quotation_history" ADD CONSTRAINT "quotation_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "web"."users"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."quotations" ADD CONSTRAINT "quotations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "web"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."quotations" ADD CONSTRAINT "quotations_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "web"."businesses"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "web"."service_pricing" ADD CONSTRAINT "service_pricing_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "web"."services"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."service_requests" ADD CONSTRAINT "service_requests_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "web"."businesses"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."service_requests" ADD CONSTRAINT "service_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "web"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "web"."service_requests" ADD CONSTRAINT "service_requests_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "web"."services"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "web"."service_requests" ADD CONSTRAINT "service_requests_quotation_id_quotations_id_fk" FOREIGN KEY ("quotation_id") REFERENCES "web"."quotations"("id") ON DELETE set null ON UPDATE no action;
CREATE INDEX "activity_logs_user_id_idx" ON "web"."activity_logs" USING btree ("user_id");
CREATE INDEX "activity_logs_business_id_idx" ON "web"."activity_logs" USING btree ("business_id");
CREATE INDEX "activity_logs_created_at_idx" ON "web"."activity_logs" USING btree ("created_at");
CREATE INDEX "admin_activity_logs_admin_email_idx" ON "web"."admin_activity_logs" USING btree ("admin_email");
CREATE INDEX "admin_activity_logs_created_at_idx" ON "web"."admin_activity_logs" USING btree ("created_at");
CREATE INDEX "agreement_audit_logs_agreement_id_idx" ON "web"."agreement_audit_logs" USING btree ("agreement_id");
CREATE INDEX "agreement_audit_logs_action_idx" ON "web"."agreement_audit_logs" USING btree ("action");
CREATE INDEX "agreement_audit_logs_created_at_idx" ON "web"."agreement_audit_logs" USING btree ("created_at");
CREATE INDEX "agreement_signatures_agreement_id_idx" ON "web"."agreement_signatures" USING btree ("agreement_id");
CREATE INDEX "agreement_signatures_signer_role_idx" ON "web"."agreement_signatures" USING btree ("signer_role");
CREATE UNIQUE INDEX "agreement_templates_code_uidx" ON "web"."agreement_templates" USING btree ("code");
CREATE INDEX "agreement_templates_category_idx" ON "web"."agreement_templates" USING btree ("category");
CREATE UNIQUE INDEX "agreements_number_uidx" ON "web"."agreements" USING btree ("agreement_number");
CREATE UNIQUE INDEX "agreements_token_uidx" ON "web"."agreements" USING btree ("secure_token");
CREATE INDEX "agreements_status_idx" ON "web"."agreements" USING btree ("status");
CREATE INDEX "agreements_user_id_idx" ON "web"."agreements" USING btree ("user_id");
CREATE INDEX "agreements_business_id_idx" ON "web"."agreements" USING btree ("business_id");
CREATE INDEX "agreements_quotation_id_idx" ON "web"."agreements" USING btree ("quotation_id");
CREATE INDEX "agreements_created_at_idx" ON "web"."agreements" USING btree ("created_at");
CREATE INDEX "businesses_owner_user_id_idx" ON "web"."businesses" USING btree ("owner_user_id");
CREATE INDEX "quotation_history_quotation_id_idx" ON "web"."quotation_history" USING btree ("quotation_id");
CREATE INDEX "quotation_history_created_at_idx" ON "web"."quotation_history" USING btree ("created_at");
CREATE UNIQUE INDEX "quotations_number_idx" ON "web"."quotations" USING btree ("quotation_number");
CREATE INDEX "quotations_user_id_idx" ON "web"."quotations" USING btree ("user_id");
CREATE INDEX "quotations_business_id_idx" ON "web"."quotations" USING btree ("business_id");
CREATE INDEX "quotations_status_idx" ON "web"."quotations" USING btree ("quotation_status");
CREATE INDEX "quotations_payment_status_idx" ON "web"."quotations" USING btree ("payment_status");
CREATE INDEX "quotations_created_at_idx" ON "web"."quotations" USING btree ("created_at");
CREATE UNIQUE INDEX "service_pricing_code_uidx" ON "web"."service_pricing" USING btree ("service_code");
CREATE INDEX "service_pricing_status_idx" ON "web"."service_pricing" USING btree ("status");
CREATE INDEX "service_pricing_type_idx" ON "web"."service_pricing" USING btree ("type");
CREATE INDEX "service_pricing_service_id_idx" ON "web"."service_pricing" USING btree ("service_id");
CREATE INDEX "service_requests_business_id_idx" ON "web"."service_requests" USING btree ("business_id");
CREATE INDEX "service_requests_user_id_idx" ON "web"."service_requests" USING btree ("user_id");
CREATE INDEX "service_requests_service_id_idx" ON "web"."service_requests" USING btree ("service_id");
CREATE INDEX "service_requests_quotation_id_idx" ON "web"."service_requests" USING btree ("quotation_id");
CREATE INDEX "service_requests_status_idx" ON "web"."service_requests" USING btree ("status");
CREATE UNIQUE INDEX "services_slug_idx" ON "web"."services" USING btree ("slug");
CREATE INDEX "services_layer_idx" ON "web"."services" USING btree ("layer");
CREATE INDEX "services_discipline_idx" ON "web"."services" USING btree ("discipline");
CREATE UNIQUE INDEX "users_clerk_id_idx" ON "web"."users" USING btree ("clerk_user_id");
CREATE UNIQUE INDEX "users_email_lower_uidx" ON "web"."users" USING btree (lower("email"));
CREATE INDEX "users_email_idx" ON "web"."users" USING btree ("email");
create table "web"."inquiries" (
	"id" uuid primary key default gen_random_uuid() not null,
	"reference" varchar(30) not null unique,
	"name" varchar(120) not null check (char_length(btrim(name)) >= 1),
	"email" varchar(254) not null,
	"phone" varchar(32),
	"company" varchar(160),
	"category" varchar(40),
	"budget" varchar(40),
	"areas" jsonb default '[]'::jsonb,
	"service_code" varchar(20),
	"message" text not null check (char_length(message) <= 4000),
	"page" varchar(200),
	"status" varchar(20) default 'new' not null check (status in ('new', 'contacted', 'qualified', 'closed', 'spam')),
	"admin_notes" text,
	"user_id" uuid references "web"."users" ("id") on delete set null,
	"ip_hash" varchar(64),
	"crm_lead_id" uuid references public.ascel_leads (id) on delete set null,
	"created_at" timestamp with time zone default now() not null,
	"updated_at" timestamp with time zone default now() not null
);
create index "inquiries_created_idx" on "web"."inquiries" ("created_at");
create index "inquiries_status_idx" on "web"."inquiries" ("status");
create index "inquiries_ip_idx" on "web"."inquiries" ("ip_hash", "created_at");

alter table "web"."quotations" add column "crm_lead_id" uuid references public.ascel_leads (id) on delete set null;

-- ---------------------------------------------------------------------------------------------
-- Access control
-- ---------------------------------------------------------------------------------------------
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'ascel_web') then
    create role ascel_web login noinherit nobypassrls connection limit 40;
  end if;
end $$;

revoke all on schema web from public, anon, authenticated;
revoke all on all tables in schema web from public, anon, authenticated;
grant usage on schema web to ascel_web;
grant select, insert, update, delete on all tables in schema web to ascel_web;
alter default privileges in schema web grant select, insert, update, delete on tables to ascel_web;
alter default privileges in schema web revoke all on tables from public, anon, authenticated;

-- Read-only view of workspace records for the website admin panel (RLS stays on; these policies admit only ascel_web).
grant usage on schema public to ascel_web;
do $$
declare relation text;
begin
  foreach relation in array array['ascel_leads', 'ascel_customers', 'ascel_quotations', 'ascel_agreements', 'ascel_projects',
    'ascel_invoices', 'ascel_payments', 'ascel_services', 'ascel_tasks', 'ascel_expenses'] loop
    execute format('grant select on public.%I to ascel_web', relation);
    execute format('drop policy if exists ascel_web_read on public.%I', relation);
    execute format('create policy ascel_web_read on public.%I for select to ascel_web using (true)', relation);
  end loop;
end $$;
grant select (id, display_name, role, title, department, active) on public.ascel_members to ascel_web;
drop policy if exists ascel_web_read on public.ascel_members;
create policy ascel_web_read on public.ascel_members for select to ascel_web using (true);

-- ---------------------------------------------------------------------------------------------
-- Website quotation request -> CRM lead
-- ---------------------------------------------------------------------------------------------
create or replace function web.quotation_to_lead() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  account web.users;
  business web.businesses;
  lead_id uuid;
begin
  if current_setting('ascel.importing', true) = 'on' then return null; end if; -- one-time data import: no CRM leads
  select * into account from web.users where id = new.user_id;
  if new.business_id is not null then select * into business from web.businesses where id = new.business_id; end if;
  insert into public.ascel_leads (company, contact, phone, email, city, source, service, value_paise, score, stage, notes, consent)
  values (
    left(coalesce(nullif(btrim(business.business_name), ''), nullif(btrim(account.full_name), ''), account.email, 'Website customer'), 160),
    left(nullif(btrim(account.full_name), ''), 120),
    left(nullif(regexp_replace(coalesce(business.phone, ''), '[^0-9+()\- ]', '', 'g'), ''), 32),
    left(lower(coalesce(nullif(business.email, ''), account.email)), 254),
    left(nullif(btrim(business.city), ''), 80),
    'Website',
    left(new.project_title, 160),
    least(greatest(round(coalesce(new.initial_estimated_cost, 0) * 100), 0), 1000000000000)::bigint,
    60,
    'New Lead',
    left(concat_ws(E'\n', 'Website request ' || new.quotation_number, nullif(new.project_description, ''), nullif(new.requirements, '')), 4000),
    true)
  returning id into lead_id;
  update web.quotations set crm_lead_id = lead_id where id = new.id;
  return null;
end $$;
revoke all on function web.quotation_to_lead() from public;
create trigger quotation_to_lead after insert on web.quotations for each row execute function web.quotation_to_lead();

-- ---------------------------------------------------------------------------------------------
-- Website pricing -> workspace service catalogue (ascel_services), matched by slug
-- ---------------------------------------------------------------------------------------------
create or replace function web.pricing_to_catalogue(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  service web.services;
  pricing web.service_pricing;
  price bigint;
  cycle text;
begin
  select * into pricing from web.service_pricing where service_code = p_code;
  select * into service from web.services where code = p_code;
  if service.id is null or service.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(service.slug) > 80 then return; end if;
  price := least(greatest(round(coalesce(pricing.small_price, 0) * 100), 0), 1000000000000)::bigint;
  cycle := case when pricing.billing ~* 'month' then 'Monthly' when pricing.billing ~* '(year|annual)' then 'Annual' else 'One-time' end;
  insert into public.ascel_services (slug, name, category, billing, price_paise, min_price_paise, active, published, show_price, summary, sort)
  values (service.slug, left(service.name, 160), left(service.discipline, 80), cycle, price, 0, true,
    coalesce(pricing.status, 'open') = 'open', pricing.small_price is not null, left(service.description, 1000),
    coalesce(nullif(regexp_replace(service.code, '\D', '', 'g'), ''), '0')::integer)
  on conflict (slug) do update set
    name = excluded.name, category = excluded.category, billing = excluded.billing, price_paise = excluded.price_paise,
    min_price_paise = least(public.ascel_services.min_price_paise, excluded.price_paise),
    published = excluded.published, show_price = excluded.show_price, summary = excluded.summary,
    updated_at = now(), row_version = public.ascel_services.row_version + 1;
end $$;
revoke all on function web.pricing_to_catalogue(text) from public;

create or replace function web.pricing_changed() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform web.pricing_to_catalogue(new.service_code);
  return null;
end $$;
revoke all on function web.pricing_changed() from public;
create trigger pricing_to_catalogue after insert or update on web.service_pricing for each row execute function web.pricing_changed();

-- ---------------------------------------------------------------------------------------------
-- Contact-form enquiry -> CRM lead
-- ---------------------------------------------------------------------------------------------
create or replace function web.inquiry_to_lead() returns trigger
language plpgsql security definer set search_path = '' as $$
declare lead_id uuid;
begin
  if current_setting('ascel.importing', true) = 'on' then return null; end if; -- one-time data import: no CRM leads
  insert into public.ascel_leads (company, contact, phone, email, source, service, score, stage, notes, consent)
  values (
    left(coalesce(nullif(btrim(new.company), ''), new.name), 160),
    left(new.name, 120),
    left(nullif(regexp_replace(coalesce(new.phone, ''), '[^0-9+()\- ]', '', 'g'), ''), 32),
    left(lower(new.email), 254),
    'Website',
    left(coalesce(nullif(new.service_code, ''), nullif(new.category, ''), 'Website enquiry'), 160),
    50,
    'New Lead',
    left(concat_ws(E'\n', 'Website enquiry ' || new.reference, case when new.budget is not null then 'Budget: ' || new.budget end, new.message), 4000),
    true)
  returning id into lead_id;
  update web.inquiries set crm_lead_id = lead_id where id = new.id;
  return null;
end $$;
revoke all on function web.inquiry_to_lead() from public;
create trigger inquiry_to_lead after insert on web.inquiries for each row execute function web.inquiry_to_lead();

-- Defence in depth: row level security on every website table; only the website role has a policy.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'web' loop
    execute format('alter table web.%I enable row level security', t);
    execute format('drop policy if exists ascel_web_all on web.%I', t);
    execute format('create policy ascel_web_all on web.%I for all to ascel_web using (true) with check (true)', t);
  end loop;
end $$;
