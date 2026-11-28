-- A true result is required for each installation access rule.
SELECT
  has_column_privilege('anon', 'public.building_branding', 'community_name', 'SELECT') AS can_read_published_name,
  has_column_privilege('anon', 'public.building_branding', 'app_icon_url', 'SELECT') AS can_read_install_icon,
  NOT has_column_privilege('anon', 'public.building_branding', 'draft', 'SELECT') AS cannot_read_draft,
  NOT has_column_privilege('anon', 'public.building_branding', 'email_reply_to', 'SELECT') AS cannot_read_email_configuration,
  NOT has_table_privilege('anon', 'public.building_branding', 'UPDATE') AS cannot_modify_branding;
