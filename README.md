# My Ha

Application française de création de CV et de lettres de motivation avec Next.js 15, Supabase, OpenAI et Stripe.

## Démarrage local

1. Utilisez Node.js 20.9 ou supérieur, puis installez les paquets avec `npm install`.
2. Copiez `.env.example` vers `.env.local` et renseignez les clés Supabase, OpenAI et Stripe.
3. Exécutez `supabase/migrations/20261217000000_initial_schema.sql` dans le SQL Editor Supabase ou avec la CLI Supabase.
4. Dans Supabase Auth, activez la vérification d’adresse e-mail et ajoutez `http://localhost:3000/auth/callback` aux URL de redirection autorisées.
5. Configurez la destination de récupération de mot de passe vers `http://localhost:3000/auth/callback?next=/auth/update-password`.
6. Dans Stripe, activez le portail client et configurez le webhook `POST /api/stripe/webhook` pour `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated` et `customer.subscription.deleted`, puis renseignez son secret dans `STRIPE_WEBHOOK_SECRET`.
7. Lancez `npm run dev`. Avant déploiement, exécutez `npm run typecheck`, `npm run lint` et `npm run build`.

## Variables d’environnement

`NEXT_PUBLIC_SITE_URL` est l’URL publique de l’application (elle doit correspondre aux URL autorisées dans Supabase). La clé `SUPABASE_SERVICE_ROLE_KEY` est utilisée uniquement par les routes administrateur et webhook. Elle ne doit jamais être préfixée par `NEXT_PUBLIC_` ni exposée au navigateur.

Le prix de l’abonnement est défini dans `/api/stripe/checkout` comme 500 centimes EUR par mois. En production, ajoutez des limites de débit aux routes de génération et de paiement, configurez des domaines e-mail vérifiés, et assurez-vous que les secrets de production sont gérés par votre hébergeur.

## Administrateur

Les pages et API d’administration exigent `app_metadata.role = "admin"` dans Supabase Auth. Attribuez ce rôle depuis un environnement de confiance avec l’API Admin Supabase; les rôles ne sont jamais modifiables depuis l’interface utilisateur. La base de données limite les mises à jour de profil utilisateur au seul champ `full_name`.
