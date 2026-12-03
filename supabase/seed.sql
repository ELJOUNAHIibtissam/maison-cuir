-- Imports the original Maison Ocre catalogue (generated from the former src/data/products.ts).
-- Run AFTER the migration. Safe to run once; re-running fails on unique slugs.
-- Images point to Unsplash (storage_path is null). Stock starts at 0 — set it in the admin.
begin;

insert into public.categories (name, slug, description, image_url, display_order, is_active) values ('Sacs', 'sacs', 'Besaces, cabas et sacs de voyage taillés pour durer une vie.', 'https://images.unsplash.com/photo-1473188588951-666fce8e7c68?auto=format&fit=crop&w=1400&q=80&h=1750&crop=focalpoint&fp-x=0.5&fp-y=0.4&fp-z=1', 0, true);
insert into public.categories (name, slug, description, image_url, display_order, is_active) values ('Petite maroquinerie', 'petite-maroquinerie', 'Portefeuilles, ceintures et bracelets — l''essentiel du quotidien.', 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1400&q=80&h=1750&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 1, true);
insert into public.categories (name, slug, description, image_url, display_order, is_active) values ('Chaussures', 'chaussures', 'Derbies, bottines et mocassins montés selon la tradition.', 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1400&q=80&h=1750&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 2, true);
insert into public.categories (name, slug, description, image_url, display_order, is_active) values ('Vestes', 'vestes', 'Blousons et perfectos en agneau plongé et daim velours.', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1400&q=80&h=1750&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 3, true);

-- Le Messager Fassi
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Messager Fassi', 'messager-fassi', 'MO-SAC-001', 'La besace d''homme qui se patine avec vous.', 'Inspiré des sacoches des messagers de la médina, le Fassi est taillé dans un cuir de vachette pleine fleur au tannage végétal. Ses deux rabats à boucles laiton protègent un intérieur pensé pour un ordinateur 14 pouces, vos carnets et vos essentiels.

Au fil des années, le cuir fonce et se patine pour révéler un caractère unique — aucun Fassi ne vieillit de la même façon.',
    (select id from public.categories where slug = 'sacs'), 2490, null, 'Vachette pleine fleur, tannage végétal', '38 × 28 × 10 cm',
    '[{"label":"Doublure","value":"Coton sergé écru"},{"label":"Quincaillerie","value":"Laiton massif brossé"},{"label":"Fabrication","value":"Cousu main au point sellier, Fès"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Best-seller']::text[], 'active', now() - interval '43410 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', null, 0), ('Havane', '#5A3A22', null, 1), ('Noir', '#1B1714', null, 2)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1473188588951-666fce8e7c68?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Messager Fassi — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1473188588951-666fce8e7c68?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.42&fp-y=0.32&fp-z=2.4', 'Le Messager Fassi — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1473188588951-666fce8e7c68?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.55&fp-z=2', 'Le Messager Fassi — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Voyageur 48h
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Voyageur 48h', 'voyageur-48h', 'MO-SAC-002', 'Le sac week-end pour les escapades sans compromis.', 'Un polochon généreux, structuré par un fond renforcé et deux poignées roulées main. Le Voyageur accompagne vos départs de dernière minute comme vos longs week-ends.

Une poche intérieure zippée garde vos documents à portée de main, tandis que la bandoulière amovible se règle à la perfection.',
    (select id from public.categories where slug = 'sacs'), 3290, null, 'Vachette grainée pleine fleur', '50 × 28 × 26 cm — 36 litres',
    '[{"label":"Doublure","value":"Toile de coton épaisse"},{"label":"Quincaillerie","value":"Laiton patiné, fermeture YKK Excella"},{"label":"Fabrication","value":"Assemblage et piqûres à la main"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Best-seller']::text[], 'active', now() - interval '43400 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', null, 0), ('Chocolat', '#3E2619', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1531938716357-224c16b5ace3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Voyageur 48h — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1531938716357-224c16b5ace3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.55&fp-y=0.45&fp-z=2.2', 'Le Voyageur 48h — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1531938716357-224c16b5ace3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.45&fp-y=0.6&fp-z=2.6', 'Le Voyageur 48h — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Cabas Tressé
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Cabas Tressé', 'cabas-tresse', 'MO-SAC-003', 'Un tressage d''artisan, une chaîne en or brossé.', 'Quarante bandes de cuir souple tressées à la main forment ce cabas spacieux, souligné d''une chaîne dorée qui s''efface ou se montre selon l''humeur.

Sa construction sans doublure lui donne une légèreté remarquable et un tombé incomparable.',
    (select id from public.categories where slug = 'sacs'), 2790, null, 'Agneau nappa, bandes de 4 cm', '42 × 34 × 14 cm',
    '[{"label":"Doublure","value":"Sans doublure, pochette amovible incluse"},{"label":"Quincaillerie","value":"Chaîne laiton finition or brossé"},{"label":"Fabrication","value":"Tressage manuel — 9 heures par pièce"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Nouveau']::text[], 'active', now() - interval '190 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', null, 0), ('Sable', '#CDB48F', null, 1), ('Noir', '#1B1714', null, 2)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Cabas Tressé — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.6&fp-z=2.4', 'Le Cabas Tressé — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1598532163257-ae3c6b2524b6?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.35&fp-y=0.3&fp-z=2.2', 'Le Cabas Tressé — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- La Besace Ambre
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('La Besace Ambre', 'besace-ambre', 'MO-SAC-004', 'Compacte, élégante, portée croisée.', 'La Besace Ambre réunit l''essentiel dans un format compact : téléphone, portefeuille, clés. Son rabat arrondi se ferme par un aimant dissimulé.

La bandoulière ajustable permet de la porter à l''épaule ou en travers du corps.',
    (select id from public.categories where slug = 'sacs'), 1690, null, 'Veau box lisse', '24 × 17 × 7 cm',
    '[{"label":"Doublure","value":"Suédine caramel"},{"label":"Bandoulière","value":"Réglable 100 – 125 cm"},{"label":"Fabrication","value":"Tranches teintées et lissées à la main"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Best-seller']::text[], 'active', now() - interval '43380 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Caramel', '#B8834F', null, 0), ('Cognac', '#9A5B2C', null, 1), ('Noir', '#1B1714', null, 2)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'La Besace Ambre — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.6&fp-z=2.2', 'La Besace Ambre — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.3&fp-y=0.55&fp-z=2.8', 'La Besace Ambre — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Cartable Ivoire
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Cartable Ivoire', 'cartable-ivoire', 'MO-SAC-005', 'Une ligne architecturale, un fermoir à poussoir.', 'Le Cartable Ivoire revisite le sac d''écolier en pièce de caractère. Sa structure rigide garde la forme au fil des années, son fermoir en laiton se ferme d''un geste.

Sa teinte ivoire, obtenue par un tannage aux extraits de mimosa, se réchauffe délicatement avec le temps.',
    (select id from public.categories where slug = 'sacs'), 2190, null, 'Veau lisse tannage végétal', '30 × 22 × 9 cm',
    '[{"label":"Doublure","value":"Cuir d''agneau"},{"label":"Fermeture","value":"Fermoir poussoir laiton"},{"label":"Fabrication","value":"Atelier de Fès, 14 heures par pièce"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Nouveau']::text[], 'active', now() - interval '170 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Ivoire', '#E6DBC6', null, 0), ('Caramel', '#B8834F', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1612902456551-333ac5afa26e?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Cartable Ivoire — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1612902456551-333ac5afa26e?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.55&fp-y=0.55&fp-z=2.2', 'Le Cartable Ivoire — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1612902456551-333ac5afa26e?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.62&fp-y=0.6&fp-z=3', 'Le Cartable Ivoire — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Sac Bordeaux Embossé
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Sac Bordeaux Embossé', 'sac-croco-bordeaux', 'MO-SAC-006', 'Un grain embossé façon croco, une anse fine.', 'Une pièce du soir à l''éclat profond. Le cuir de veau est embossé à chaud puis ciré pour révéler des reflets bordeaux d''une grande richesse.

Produit en série limitée à 60 exemplaires numérotés.',
    (select id from public.categories where slug = 'sacs'), 2450, null, 'Veau embossé, finition cirée', '20 × 24 × 8 cm',
    '[{"label":"Doublure","value":"Agneau bordeaux"},{"label":"Série","value":"60 exemplaires numérotés"},{"label":"Fabrication","value":"Assemblage et finitions main"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Édition limitée']::text[], 'active', now() - interval '43360 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Bordeaux', '#5E1F24', null, 0), ('Noir', '#1B1714', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Sac Bordeaux Embossé — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.65&fp-z=2.4', 'Le Sac Bordeaux Embossé — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.45&fp-z=2.6', 'Le Sac Bordeaux Embossé — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Cabas Nuit
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Cabas Nuit', 'cabas-noir', 'MO-SAC-007', 'Le cabas de travail par excellence.', 'Un cabas aux lignes nettes qui accueille un ordinateur 15 pouces et une journée entière. La poche frontale plaquée accueille titres de transport et téléphone.

Les anses doublées sont renforcées pour supporter jusqu''à 12 kg.',
    (select id from public.categories where slug = 'sacs'), 2290, null, 'Vachette grainée', '40 × 32 × 13 cm',
    '[{"label":"Doublure","value":"Microfibre noire"},{"label":"Poches","value":"1 poche zippée, 2 poches plaquées"},{"label":"Fabrication","value":"Coutures sellier renforcées"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array[]::text[], 'active', now() - interval '43350 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Noir', '#1B1714', null, 0), ('Chocolat', '#3E2619', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1614179689702-355944cd0918?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Cabas Nuit — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1614179689702-355944cd0918?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.6&fp-z=2.2', 'Le Cabas Nuit — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1614179689702-355944cd0918?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.3&fp-z=2.6', 'Le Cabas Nuit — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Sac à Dos Médina
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Sac à Dos Médina', 'sac-a-dos-medina', 'MO-SAC-008', 'Le sac à dos citadin, souple et indestructible.', 'Coupé dans un cuir pull-up huilé qui s''éclaircit sous la pression, le Médina se patine au rythme de vos trajets.

Ses bretelles matelassées et son dos rembourré offrent un confort de portage remarquable.',
    (select id from public.categories where slug = 'sacs'), 2890, 2590, 'Vachette pull-up huilée', '40 × 30 × 14 cm — 18 litres',
    '[{"label":"Doublure","value":"Toile de coton"},{"label":"Compartiment","value":"Ordinateur jusqu''à 15 pouces"},{"label":"Fabrication","value":"Atelier de Fès"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array['Nouveau']::text[], 'active', now() - interval '140 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', null, 0), ('Havane', '#5A3A22', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Sac à Dos Médina — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.55&fp-z=2.2', 'Le Sac à Dos Médina — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.25&fp-z=2.6', 'Le Sac à Dos Médina — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Sac Rubis
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Sac Rubis', 'sac-rubis', 'MO-SAC-009', 'Un rouge profond, une silhouette sculpturale.', 'Le Rubis est un sac à main structuré, porté à la main ou à l''épaule. Son cuir box au fini miroir est poli à la pierre d''agate.

Un fermoir sculpté signe la pièce.',
    (select id from public.categories where slug = 'sacs'), 2890, null, 'Veau box glacé', '26 × 22 × 11 cm',
    '[{"label":"Doublure","value":"Agneau"},{"label":"Fermeture","value":"Fermoir tourniquet"},{"label":"Fabrication","value":"Lissage à la pierre d''agate"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array[]::text[], 'active', now() - interval '43330 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Rubis', '#9E1B22', null, 0), ('Noir', '#1B1714', null, 1), ('Caramel', '#B8834F', null, 2)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Sac Rubis — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.55&fp-y=0.5&fp-z=2.4', 'Le Sac Rubis — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.25&fp-z=2.6', 'Le Sac Rubis — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Cartable Ardoise
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Cartable Ardoise', 'cartable-ardoise', 'MO-SAC-010', 'Le cartable d''homme, sobre et intemporel.', 'Deux sangles à boucles, une poignée sur le dessus et un volume pensé pour les documents A4 : le cartable dans sa plus pure expression.

Le cuir ardoise est teinté au tonneau pour une couleur traversante.',
    (select id from public.categories where slug = 'sacs'), 1990, null, 'Vachette teintée au tonneau', '36 × 27 × 10 cm',
    '[{"label":"Doublure","value":"Toile de coton gris"},{"label":"Quincaillerie","value":"Acier finition gunmetal"},{"label":"Fabrication","value":"Atelier de Fès"},{"label":"Entretien","value":"Nourrir deux fois par an avec un baume incolore. Éviter l''exposition prolongée au soleil."}]'::jsonb, null, array[]::text[], 'active', now() - interval '43320 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Ardoise', '#6C6A66', null, 0), ('Noir', '#1B1714', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Cartable Ardoise — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.55&fp-z=2.6', 'Le Cartable Ardoise — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.45&fp-z=3.4', 'Le Cartable Ardoise — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Portefeuille Héritage
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Portefeuille Héritage', 'portefeuille-heritage', 'MO-PM-001', 'Le portefeuille qui traverse les décennies.', 'Huit emplacements pour cartes, deux compartiments à billets et une épaisseur réduite au strict minimum : l''Héritage se glisse dans une poche de veste sans la déformer.

Chaque pièce est cousue main avec un fil de lin ciré.',
    (select id from public.categories where slug = 'petite-maroquinerie'), 690, null, 'Veau pleine fleur tannage végétal', '11 × 9 × 1,2 cm (fermé)',
    '[{"label":"Rangements","value":"8 cartes, 2 billets"},{"label":"Fil","value":"Lin ciré, point sellier"},{"label":"Personnalisation","value":"Initiales embossées sur demande"},{"label":"Entretien","value":"Un léger baume une fois par an suffit."}]'::jsonb, null, array['Best-seller']::text[], 'active', now() - interval '43310 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', null, 0), ('Havane', '#5A3A22', null, 1), ('Noir', '#1B1714', null, 2)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Portefeuille Héritage — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=2.4', 'Le Portefeuille Héritage — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.45&fp-y=0.4&fp-z=3.2', 'Le Portefeuille Héritage — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Porte-billets Nuit
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Porte-billets Nuit', 'porte-billets-nuit', 'MO-PM-002', 'Un porte-billets fin, d''une rigueur parfaite.', 'Une seule pièce de cuir pliée, sans surplus. Le Porte-billets Nuit accueille six cartes et vos billets sans jamais forcer.

Ses tranches sont teintées et polies à la main en sept passages.',
    (select id from public.categories where slug = 'petite-maroquinerie'), 590, null, 'Veau Epsom', '11,5 × 9 cm',
    '[{"label":"Rangements","value":"6 cartes, 1 billet"},{"label":"Tranches","value":"Teintées et polies main"},{"label":"Personnalisation","value":"Initiales embossées sur demande"},{"label":"Entretien","value":"Un léger baume une fois par an suffit."}]'::jsonb, null, array['Nouveau']::text[], 'active', now() - interval '100 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Chocolat', '#3E2619', null, 0), ('Noir', '#1B1714', null, 1)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Porte-billets Nuit — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.4&fp-z=2.2', 'Le Porte-billets Nuit — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1606503825008-909a67e63c3d?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.3&fp-z=2.8', 'Le Porte-billets Nuit — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- La Ceinture Sellier
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('La Ceinture Sellier', 'ceinture-sellier', 'MO-PM-003', 'Une ceinture de 35 mm, une boucle en laiton massif.', 'Découpée dans le collet d''un cuir de selle de 4 mm, la Ceinture Sellier est faite pour durer plusieurs générations.

Sa boucle interchangeable se fixe par vis, pour la changer ou l''entretenir facilement.',
    (select id from public.categories where slug = 'petite-maroquinerie'), 790, null, 'Cuir de selle 4 mm, tannage végétal', null,
    '[{"label":"Largeur","value":"35 mm"},{"label":"Boucle","value":"Laiton massif, fixation par vis"},{"label":"Fabrication","value":"Tranches arrondies et cirées"},{"label":"Conseil","value":"Choisir 5 cm de plus que votre tour de taille"},{"label":"Entretien","value":"Graisser légèrement deux fois par an."}]'::jsonb, 'Tour de taille', array['Best-seller']::text[], 'active', now() - interval '43290 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', '85 cm', 0), ('Cognac', '#9A5B2C', '90 cm', 1), ('Cognac', '#9A5B2C', '95 cm', 2), ('Cognac', '#9A5B2C', '100 cm', 3), ('Cognac', '#9A5B2C', '105 cm', 4), ('Cognac', '#9A5B2C', '110 cm', 5), ('Chocolat', '#3E2619', '85 cm', 6), ('Chocolat', '#3E2619', '90 cm', 7), ('Chocolat', '#3E2619', '95 cm', 8), ('Chocolat', '#3E2619', '100 cm', 9), ('Chocolat', '#3E2619', '105 cm', 10), ('Chocolat', '#3E2619', '110 cm', 11), ('Noir', '#1B1714', '85 cm', 12), ('Noir', '#1B1714', '90 cm', 13), ('Noir', '#1B1714', '95 cm', 14), ('Noir', '#1B1714', '100 cm', 15), ('Noir', '#1B1714', '105 cm', 16), ('Noir', '#1B1714', '110 cm', 17)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'La Ceinture Sellier — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.5&fp-z=2.2', 'La Ceinture Sellier — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.3&fp-y=0.4&fp-z=2.4', 'La Ceinture Sellier — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Bracelet de Montre Atlas
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Bracelet de Montre Atlas', 'bracelet-montre-atlas', 'MO-PM-004', 'Offrez une seconde vie à votre montre.', 'Un bracelet doublé et cousu main, aux bords légèrement bombés, qui épouse le poignet dès les premiers jours.

Livré avec barrettes à ressort à dégagement rapide pour un montage sans outil.',
    (select id from public.categories where slug = 'petite-maroquinerie'), 450, null, 'Veau pleine fleur, doublure agneau', null,
    '[{"label":"Longueur","value":"120 / 75 mm"},{"label":"Boucle","value":"Acier inoxydable brossé"},{"label":"Montage","value":"Barrettes à dégagement rapide incluses"},{"label":"Fabrication","value":"Cousu main"},{"label":"Entretien","value":"Éviter le contact prolongé avec l''eau."}]'::jsonb, 'Largeur', array['Nouveau']::text[], 'active', now() - interval '80 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Chocolat', '#3E2619', '18 mm', 0), ('Chocolat', '#3E2619', '20 mm', 1), ('Chocolat', '#3E2619', '22 mm', 2), ('Cognac', '#9A5B2C', '18 mm', 3), ('Cognac', '#9A5B2C', '20 mm', 4), ('Cognac', '#9A5B2C', '22 mm', 5), ('Noir', '#1B1714', '18 mm', 6), ('Noir', '#1B1714', '20 mm', 7), ('Noir', '#1B1714', '22 mm', 8)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Bracelet de Montre Atlas — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.55&fp-y=0.3&fp-z=2.2', 'Le Bracelet de Montre Atlas — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.55&fp-y=0.45&fp-z=2.8', 'Le Bracelet de Montre Atlas — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Derby Cognac
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Derby Cognac', 'derby-cognac', 'MO-CH-001', 'Le derby de tous les jours, monté Goodyear.', 'Une forme légèrement arrondie, un laçage ouvert et un cuir patiné à la main en atelier : le Derby Cognac habille un costume comme un jean brut.

Son montage Goodyear permet de le ressemeler indéfiniment.',
    (select id from public.categories where slug = 'chaussures'), 1890, null, null, null,
    '[{"label":"Tige","value":"Veau box patiné main"},{"label":"Doublure","value":"Cuir de veau naturel"},{"label":"Semelle","value":"Cuir, montage Goodyear"},{"label":"Forme","value":"Bout rond, chaussant standard"},{"label":"Fabrication","value":"Près de 200 opérations manuelles"},{"label":"Entretien","value":"Cirer et embauchoirs en cèdre recommandés."}]'::jsonb, 'Pointure', array['Best-seller']::text[], 'active', now() - interval '43270 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', '39', 0), ('Cognac', '#9A5B2C', '40', 1), ('Cognac', '#9A5B2C', '41', 2), ('Cognac', '#9A5B2C', '42', 3), ('Cognac', '#9A5B2C', '43', 4), ('Cognac', '#9A5B2C', '44', 5), ('Cognac', '#9A5B2C', '45', 6), ('Chocolat', '#3E2619', '39', 7), ('Chocolat', '#3E2619', '40', 8), ('Chocolat', '#3E2619', '41', 9), ('Chocolat', '#3E2619', '42', 10), ('Chocolat', '#3E2619', '43', 11), ('Chocolat', '#3E2619', '44', 12), ('Chocolat', '#3E2619', '45', 13)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Derby Cognac — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.4&fp-z=2.2', 'Le Derby Cognac — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.3&fp-y=0.3&fp-z=2.4', 'Le Derby Cognac — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Double Boucle
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Double Boucle', 'mocassin-boucles', 'MO-CH-002', 'L''élégance décontractée d''une double boucle.', 'Une chaussure à double boucle au cuir havane nuancé, patiné pour révéler des reflets profonds.

Elle se porte sans chaussettes l''été, avec un flanelle l''hiver.',
    (select id from public.categories where slug = 'chaussures'), 2090, null, null, null,
    '[{"label":"Tige","value":"Veau patiné havane"},{"label":"Doublure","value":"Cuir de veau"},{"label":"Semelle","value":"Cuir, montage Blake"},{"label":"Boucles","value":"Laiton vieilli"},{"label":"Fabrication","value":"Patine réalisée à la main"},{"label":"Entretien","value":"Cirer et embauchoirs en cèdre recommandés."}]'::jsonb, 'Pointure', array[]::text[], 'active', now() - interval '43260 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Havane', '#5A3A22', '39', 0), ('Havane', '#5A3A22', '40', 1), ('Havane', '#5A3A22', '41', 2), ('Havane', '#5A3A22', '42', 3), ('Havane', '#5A3A22', '43', 4), ('Havane', '#5A3A22', '44', 5), ('Havane', '#5A3A22', '45', 6), ('Noir', '#1B1714', '39', 7), ('Noir', '#1B1714', '40', 8), ('Noir', '#1B1714', '41', 9), ('Noir', '#1B1714', '42', 10), ('Noir', '#1B1714', '43', 11), ('Noir', '#1B1714', '44', 12), ('Noir', '#1B1714', '45', 13)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Double Boucle — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.47&fp-y=0.55&fp-z=3', 'Le Double Boucle — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.52&fp-y=0.55&fp-z=4', 'Le Double Boucle — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- La Bottine Atlas
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('La Bottine Atlas', 'bottine-atlas', 'MO-CH-003', 'La bottine de ville qui ne craint pas l''hiver.', 'Une tige montante, un cuir gras hydrofuge et une semelle Commando : l''Atlas affronte les pavés mouillés avec élégance.

Ses crochets en laiton facilitent un laçage rapide.',
    (select id from public.categories where slug = 'chaussures'), 2290, null, null, null,
    '[{"label":"Tige","value":"Veau gras hydrofuge"},{"label":"Doublure","value":"Cuir de veau"},{"label":"Semelle","value":"Gomme Commando, montage Goodyear"},{"label":"Hauteur de tige","value":"14 cm"},{"label":"Fabrication","value":"Atelier de Fès"},{"label":"Entretien","value":"Graisse imperméabilisante une fois par saison."}]'::jsonb, 'Pointure', array['Nouveau']::text[], 'active', now() - interval '50 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Chocolat', '#3E2619', '39', 0), ('Chocolat', '#3E2619', '40', 1), ('Chocolat', '#3E2619', '41', 2), ('Chocolat', '#3E2619', '42', 3), ('Chocolat', '#3E2619', '43', 4), ('Chocolat', '#3E2619', '44', 5), ('Chocolat', '#3E2619', '45', 6), ('Noir', '#1B1714', '39', 7), ('Noir', '#1B1714', '40', 8), ('Noir', '#1B1714', '41', 9), ('Noir', '#1B1714', '42', 10), ('Noir', '#1B1714', '43', 11), ('Noir', '#1B1714', '44', 12), ('Noir', '#1B1714', '45', 13)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'La Bottine Atlas — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.45&fp-y=0.6&fp-z=2', 'La Bottine Atlas — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.5&fp-z=2.4', 'La Bottine Atlas — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- La Bottine Rangers
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('La Bottine Rangers', 'bottine-rangers', 'MO-CH-004', 'Rustique, robuste, faite pour marcher loin.', 'Un cuir pull-up épais, une semelle crantée et un rembourrage de cheville : la Rangers est prête pour tous les terrains.

Elle se patine avec chaque sortie pour devenir vraiment la vôtre.',
    (select id from public.categories where slug = 'chaussures'), 2190, null, null, null,
    '[{"label":"Tige","value":"Vachette pull-up 2,4 mm"},{"label":"Doublure","value":"Cuir de veau"},{"label":"Semelle","value":"Gomme crantée, montage Goodyear"},{"label":"Hauteur de tige","value":"16 cm"},{"label":"Fabrication","value":"Atelier de Fès"},{"label":"Entretien","value":"Graisse imperméabilisante une fois par saison."}]'::jsonb, 'Pointure', array[]::text[], 'active', now() - interval '43240 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Cognac', '#9A5B2C', '39', 0), ('Cognac', '#9A5B2C', '40', 1), ('Cognac', '#9A5B2C', '41', 2), ('Cognac', '#9A5B2C', '42', 3), ('Cognac', '#9A5B2C', '43', 4), ('Cognac', '#9A5B2C', '44', 5), ('Cognac', '#9A5B2C', '45', 6), ('Havane', '#5A3A22', '39', 7), ('Havane', '#5A3A22', '40', 8), ('Havane', '#5A3A22', '41', 9), ('Havane', '#5A3A22', '42', 10), ('Havane', '#5A3A22', '43', 11), ('Havane', '#5A3A22', '44', 12), ('Havane', '#5A3A22', '45', 13)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'La Bottine Rangers — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'La Bottine Rangers — portée', false, 1),
  ('https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.4&fp-y=0.55&fp-z=2', 'La Bottine Rangers — détail du cuir', false, 2),
  ('https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.6&fp-y=0.6&fp-z=2.4', 'La Bottine Rangers — détail des finitions', false, 3)) as x(url, alt, prim, ord);

-- Le Perfecto Nuit
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Perfecto Nuit', 'perfecto-nuit', 'MO-VE-001', 'L''icône rock, en agneau plongé.', 'La coupe perfecto dans sa version la plus raffinée : un agneau plongé d''une souplesse incomparable, des zips asymétriques et une ceinture à boucle.

Coupé près du corps, il se porte aussi bien sur un t-shirt que sur une chemise.',
    (select id from public.categories where slug = 'vestes'), 4290, null, 'Agneau plongé 0,8 mm', null,
    '[{"label":"Doublure","value":"Viscose et coton"},{"label":"Coupe","value":"Ajustée — prendre votre taille habituelle"},{"label":"Fermetures","value":"Zips métal finition argent"},{"label":"Fabrication","value":"Assemblage par un maître tailleur"},{"label":"Entretien","value":"Nettoyage chez un spécialiste cuir uniquement."}]'::jsonb, 'Taille', array['Best-seller']::text[], 'active', now() - interval '43230 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Noir', '#1B1714', 'XS', 0), ('Noir', '#1B1714', 'S', 1), ('Noir', '#1B1714', 'M', 2), ('Noir', '#1B1714', 'L', 3), ('Noir', '#1B1714', 'XL', 4), ('Noir', '#1B1714', 'XXL', 5), ('Chocolat', '#3E2619', 'XS', 6), ('Chocolat', '#3E2619', 'S', 7), ('Chocolat', '#3E2619', 'M', 8), ('Chocolat', '#3E2619', 'L', 9), ('Chocolat', '#3E2619', 'XL', 10), ('Chocolat', '#3E2619', 'XXL', 11)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Perfecto Nuit — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Perfecto Nuit — porté', false, 1),
  ('https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.45&fp-z=2.2', 'Le Perfecto Nuit — détail du cuir', false, 2),
  ('https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.4&fp-y=0.3&fp-z=2.6', 'Le Perfecto Nuit — détail des finitions', false, 3)) as x(url, alt, prim, ord);

-- Le Blouson Daim Caramel
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Blouson Daim Caramel', 'blouson-daim-caramel', 'MO-VE-002', 'La chaleur du daim, la légèreté d''une chemise.', 'Un blouson-chemise en daim velours, aux épaules naturelles et aux poches poitrine plaquées. Le caramel s''accorde avec le denim brut comme avec un pantalon de flanelle.

Le daim est traité anti-taches sans altérer son toucher.',
    (select id from public.categories where slug = 'vestes'), 3890, null, 'Daim de chèvre velours', null,
    '[{"label":"Doublure","value":"Non doublé"},{"label":"Coupe","value":"Droite — prendre votre taille habituelle"},{"label":"Fermeture","value":"Boutons pression laiton"},{"label":"Fabrication","value":"Coupe et montage en atelier"},{"label":"Entretien","value":"Brosse à daim, nettoyage chez un spécialiste."}]'::jsonb, 'Taille', array['Nouveau']::text[], 'active', now() - interval '20 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Caramel', '#B8834F', 'XS', 0), ('Caramel', '#B8834F', 'S', 1), ('Caramel', '#B8834F', 'M', 2), ('Caramel', '#B8834F', 'L', 3), ('Caramel', '#B8834F', 'XL', 4), ('Caramel', '#B8834F', 'XXL', 5), ('Chocolat', '#3E2619', 'XS', 6), ('Chocolat', '#3E2619', 'S', 7), ('Chocolat', '#3E2619', 'M', 8), ('Chocolat', '#3E2619', 'L', 9), ('Chocolat', '#3E2619', 'XL', 10), ('Chocolat', '#3E2619', 'XXL', 11)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1617114919297-3c8ddb01f599?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Blouson Daim Caramel — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1617114919297-3c8ddb01f599?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.35&fp-z=2.2', 'Le Blouson Daim Caramel — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1617114919297-3c8ddb01f599?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.3&fp-z=3', 'Le Blouson Daim Caramel — détail des finitions', false, 2)) as x(url, alt, prim, ord);

-- Le Biker Brut
with p as (
  insert into public.products (name, slug, sku, short_description, description, category_id, price, sale_price, leather_type, dimensions, specifications, size_label, badges, status, created_at)
  values ('Le Biker Brut', 'biker-brut', 'MO-VE-003', 'Un cuir de vachette épais, une allure sans concession.', 'Coupé dans une vachette de 1,2 mm, le Biker Brut est rigide au premier jour puis se forme à vos épaules au fil des semaines.

Série limitée à 40 pièces par saison.',
    (select id from public.categories where slug = 'vestes'), 4490, null, 'Vachette 1,2 mm, finition cirée', null,
    '[{"label":"Doublure","value":"Coton matelassé"},{"label":"Coupe","value":"Ajustée — prendre une taille au-dessus"},{"label":"Fermetures","value":"Zips laiton"},{"label":"Série","value":"40 pièces par saison"},{"label":"Entretien","value":"Nettoyage chez un spécialiste cuir uniquement."}]'::jsonb, 'Taille', array['Édition limitée']::text[], 'active', now() - interval '43210 minutes')
  returning id
), v as (
  insert into public.product_variants (product_id, color, color_hex, size, display_order)
  select p.id, x.color, x.hex, x.size, x.ord from p, (values ('Noir', '#1B1714', 'XS', 0), ('Noir', '#1B1714', 'S', 1), ('Noir', '#1B1714', 'M', 2), ('Noir', '#1B1714', 'L', 3), ('Noir', '#1B1714', 'XL', 4), ('Noir', '#1B1714', 'XXL', 5)) as x(color, hex, size, ord)
)
insert into public.product_images (product_id, image_url, alt, is_primary, display_order)
select p.id, x.url, x.alt, x.prim, x.ord from p, (values ('https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.5&fp-z=1', 'Le Biker Brut — vue d''ensemble', true, 0),
  ('https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.35&fp-z=2', 'Le Biker Brut — détail du cuir', false, 1),
  ('https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1600&q=80&h=2000&crop=focalpoint&fp-x=0.5&fp-y=0.4&fp-z=2.6', 'Le Biker Brut — détail des finitions', false, 2)) as x(url, alt, prim, ord);

commit;
