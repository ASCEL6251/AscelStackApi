# Approving the first founder device

Every desktop device must be approved by a founder. The very first one has no founder to approve it, so a trusted operator approves it once in the Supabase SQL editor.

1. Open AscelStack One, enter a device name, and sign in with Google. The app waits on "approval required".
2. In Supabase → SQL editor, find the pending device and check the label and member:
   ```sql
   select d.id, d.label, d.platform, d.created_at, m.display_name, m.role
   from public.ascel_devices d join public.ascel_members m on m.id = d.member_id
   where d.status = 'pending' order by d.created_at desc;
   ```
3. Approve it (founders only):
   ```sql
   with approved as (
     update public.ascel_devices d set status = 'approved'
       from public.ascel_members m
      where d.id = '<device-uuid>'::uuid and d.member_id = m.id and m.active and m.role <> 'Staff' and d.status = 'pending'
     returning d.id, d.member_id
   )
   insert into public.ascel_audit (actor_id, action, subject_id)
   select member_id, 'device.bootstrap_approved', id from approved;
   ```
4. The app signs in. From now on, approve other devices in **Security & devices**.
