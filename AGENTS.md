<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Database schema changes go through Drizzle custom SQL migrations in drizzle/migrations; roles live only in public.user_roles checked via public.has_role, and orders/payments are written server-side only (no client INSERT grants) so customers cannot forge amounts or statuses.
