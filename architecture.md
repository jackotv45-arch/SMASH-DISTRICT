# Architecture et direction artistique

Projet React, TypeScript, Vite, TanStack Router, Tailwind CSS v4 et Motion. Le panier utilise le stockage local et la logique métier existante de `src/lib/cart.tsx` et `src/lib/customization.ts`; les produits, prix et règles de livraison vivent dans `src/data`. Les pages Carte, plat `/carte/$slug`, Panier, Livraison et Confirmation sont conservées.

## Direction
- **Mouvement :** éditorial gastronomique contemporain, avec la chaleur visuelle d'une cuisine de smash burgers.
- **Principes :** produit d'abord; navigation précise; animation courte et utile; contrôle tactile confortable.
- **Couleurs :** charbon profond en toile de fond, cheddar pour l'action, crème pour la lecture, rouge ketchup en accent mesuré.
- **Mise en page :** visuels panoramiques, compositions décentrées, grands titres et fiches éditoriales plutôt que fenêtres modales.
- **Signatures :** étiquette best-seller, filets cheddar fins, prix en capsules, photos au cadrage généreux.
- **Interactions :** ajouter sans quitter la carte; filtres sticky; routes dédiées pour les choix approfondis; confirmation immédiate.
- **Animation :** transitions courtes, sans effet bloquant; respecter `prefers-reduced-motion`.
- **Typographie :** Anton pour les titres condensés, Bricolage Grotesque pour l'interface et les textes.
- **Voix :** directe et gourmande. Exemples : « Fondant. Juteux. Livré chaud. », « Smashé minute, cheddar fondant. »
- **Marque :** SMASH DISTRIC, généreuse, franche et artisanale; le jaune cheddar reste son accent propriétaire.

## Performance et accessibilité
Réutiliser les WebP existants, charger les images sous la ligne de flottaison en différé, garder l'image du héros en priorité, ajouter routes manifest et dimensions intrinsèques, safe areas iOS, focus visible et alternatives textuelles.
