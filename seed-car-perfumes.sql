-- Car Perfumes: Lavenderous, Oudh, Aqua Cool and the Pack of 3. Safe to re-run; touches only these ids.
begin;

insert into public.products (
  id, slug, name, tagline, description, ingredients, category, gender,
  price, compare_at, price_by_volume, volumes, featured_volume, variant_label,
  content_by_volume, notes, longevity, projection, occasions, moods,
  rating, reviews_count, badge, best_seller, new_arrival, trending,
  amazon_choice, amazon_url, video_url, position
) values (
  'h-lavenderous-car-perfume', 'lavenderous-car-perfume', 'Lavenderous Car Perfume', 'A calming lavender scent in an elegant glass hanger with a gold cap and gold rope, made to keep your car fresh and relaxing on every drive.', 'Lavenderous by Itrawala brings the soft, calming scent of lavender into your car. Presented in a clear square glass bottle with a gold ''Car Perfume'' cap and a braided gold hanging rope, it hangs neatly from the rear-view mirror and adds a premium touch to any interior. Its relaxing lavender fragrance helps turn traffic and long drives into a calmer experience, while keeping the cabin fresh. Features: Long-lasting fragrance, keeps your car fresh, non-spill design, elegant square glass bottle with luxury finish cap and premium hanging rope, easy to hang on the rear-view mirror, travel friendly, also works for home, office or wardrobe. Lavenderous is part of Itrawala''s Car Perfume range alongside Oudh and Aqua Cool, and is also available in the Pack of 3 gift set. Bring home Lavenderous from Itrawala and make every drive feel calm.', '',
  'Car Perfume', 'Unisex',
  399, NULL, '{"1 Bottle":{"price":399}}'::jsonb,
  ARRAY['1 Bottle']::text[], '1 Bottle', NULL,
  NULL, '{"top":["Lavender"],"heart":[],"base":[]}'::jsonb,
  '', '', '{}', '{}',
  4.6, 0, NULL,
  false, true, false,
  false, NULL, NULL,
  114
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, tagline = excluded.tagline,
  description = excluded.description, ingredients = excluded.ingredients,
  category = excluded.category, gender = excluded.gender,
  price = excluded.price, compare_at = excluded.compare_at,
  price_by_volume = excluded.price_by_volume, volumes = excluded.volumes,
  featured_volume = excluded.featured_volume, variant_label = excluded.variant_label,
  content_by_volume = excluded.content_by_volume, notes = excluded.notes,
  longevity = excluded.longevity, projection = excluded.projection,
  occasions = excluded.occasions, moods = excluded.moods,
  rating = excluded.rating, reviews_count = excluded.reviews_count,
  badge = excluded.badge, best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival, trending = excluded.trending,
  amazon_choice = excluded.amazon_choice, amazon_url = excluded.amazon_url,
  video_url = excluded.video_url, position = excluded.position;

insert into public.products (
  id, slug, name, tagline, description, ingredients, category, gender,
  price, compare_at, price_by_volume, volumes, featured_volume, variant_label,
  content_by_volume, notes, longevity, projection, occasions, moods,
  rating, reviews_count, badge, best_seller, new_arrival, trending,
  amazon_choice, amazon_url, video_url, position
) values (
  'h-oudh-car-perfume', 'oudh-car-perfume', 'Oudh Car Perfume', 'A premium, rich oudh aroma in an amber-filled glass hanger with a gold cap and gold rope, for a warm and luxurious feel inside your car.', 'Oudh by Itrawala brings the rich, warm character of oudh to your car. The golden fragrance sits in a clear square glass bottle with a gold ''Car Perfume'' cap and a braided gold hanging rope, giving your dashboard a luxurious look. Its premium oudh aroma fills the cabin with a deep, woody warmth, ideal for those who love a bold and classic fragrance. Features: Long-lasting fragrance, keeps your car fresh, non-spill design, elegant square glass bottle with luxury finish cap and premium hanging rope, easy to hang on the rear-view mirror, travel friendly, also works for home, office or wardrobe. Oudh is part of Itrawala''s Car Perfume range alongside Lavenderous and Aqua Cool, and is also available in the Pack of 3 gift set. Order Oudh from Itrawala and give every drive a touch of royalty.', '',
  'Car Perfume', 'Unisex',
  399, NULL, '{"1 Bottle":{"price":399}}'::jsonb,
  ARRAY['1 Bottle']::text[], '1 Bottle', NULL,
  NULL, '{"top":["Oudh"],"heart":[],"base":[]}'::jsonb,
  '', '', '{}', '{}',
  4.6, 0, NULL,
  false, true, false,
  false, NULL, NULL,
  115
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, tagline = excluded.tagline,
  description = excluded.description, ingredients = excluded.ingredients,
  category = excluded.category, gender = excluded.gender,
  price = excluded.price, compare_at = excluded.compare_at,
  price_by_volume = excluded.price_by_volume, volumes = excluded.volumes,
  featured_volume = excluded.featured_volume, variant_label = excluded.variant_label,
  content_by_volume = excluded.content_by_volume, notes = excluded.notes,
  longevity = excluded.longevity, projection = excluded.projection,
  occasions = excluded.occasions, moods = excluded.moods,
  rating = excluded.rating, reviews_count = excluded.reviews_count,
  badge = excluded.badge, best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival, trending = excluded.trending,
  amazon_choice = excluded.amazon_choice, amazon_url = excluded.amazon_url,
  video_url = excluded.video_url, position = excluded.position;

insert into public.products (
  id, slug, name, tagline, description, ingredients, category, gender,
  price, compare_at, price_by_volume, volumes, featured_volume, variant_label,
  content_by_volume, notes, longevity, projection, occasions, moods,
  rating, reviews_count, badge, best_seller, new_arrival, trending,
  amazon_choice, amazon_url, video_url, position
) values (
  'h-aqua-cool-car-perfume', 'aqua-cool-car-perfume', 'Aqua Cool Car Perfume', 'A fresh, cool aquatic scent in a sleek glass hanger with a black cap and black rope, made to keep your car feeling clean and fresh.', 'Aqua Cool by Itrawala brings a fresh, cool and clean feel to your car. Presented in a clear square glass bottle with a black ''Car Perfume'' cap, a gold bead and a braided black hanging rope, it suits modern interiors with a sleek, stylish look. Its refreshing aquatic character keeps the cabin feeling light and fresh, perfect for daily drives and hot days. Features: Long-lasting fragrance, keeps your car fresh, non-spill design, elegant square glass bottle with luxury finish cap and premium hanging rope, easy to hang on the rear-view mirror, travel friendly, also works for home, office or wardrobe. Aqua Cool is part of Itrawala''s Car Perfume range alongside Lavenderous and Oudh, and is also available in the Pack of 3 gift set. Shop Aqua Cool from Itrawala and keep every drive fresh.', '',
  'Car Perfume', 'Unisex',
  399, NULL, '{"1 Bottle":{"price":399}}'::jsonb,
  ARRAY['1 Bottle']::text[], '1 Bottle', NULL,
  NULL, '{"top":["Aquatic","Fresh"],"heart":[],"base":[]}'::jsonb,
  '', '', '{}', '{}',
  4.6, 0, NULL,
  false, true, false,
  false, NULL, NULL,
  116
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, tagline = excluded.tagline,
  description = excluded.description, ingredients = excluded.ingredients,
  category = excluded.category, gender = excluded.gender,
  price = excluded.price, compare_at = excluded.compare_at,
  price_by_volume = excluded.price_by_volume, volumes = excluded.volumes,
  featured_volume = excluded.featured_volume, variant_label = excluded.variant_label,
  content_by_volume = excluded.content_by_volume, notes = excluded.notes,
  longevity = excluded.longevity, projection = excluded.projection,
  occasions = excluded.occasions, moods = excluded.moods,
  rating = excluded.rating, reviews_count = excluded.reviews_count,
  badge = excluded.badge, best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival, trending = excluded.trending,
  amazon_choice = excluded.amazon_choice, amazon_url = excluded.amazon_url,
  video_url = excluded.video_url, position = excluded.position;

insert into public.products (
  id, slug, name, tagline, description, ingredients, category, gender,
  price, compare_at, price_by_volume, volumes, featured_volume, variant_label,
  content_by_volume, notes, longevity, projection, occasions, moods,
  rating, reviews_count, badge, best_seller, new_arrival, trending,
  amazon_choice, amazon_url, video_url, position
) values (
  'h-car-perfume-gift-set-pack-of-3', 'car-perfume-gift-set-pack-of-3', 'Itrawala Premium Car Perfume Gift Set – Pack of 3 (Lavenderous, Oudh, Aqua Cool)', 'All three car perfume hangers in one luxury black gift box: calming Lavenderous, rich Oudh and fresh Aqua Cool.', 'The Itrawala Premium Car Perfume Gift Set brings together our three car perfume hangers in a luxury black gift box with Itrawala''s gold logo. Inside you get Lavenderous with its calming lavender scent, Oudh with its premium, warm oudh aroma, and Aqua Cool with its fresh and cool character, so you can switch the mood of your car whenever you like. Each comes in a clear square glass bottle with a luxury finish cap and a premium braided hanging rope. Features: Long-lasting fragrance, keeps your car fresh, non-spill design, elegant square glass bottle with luxury finish cap and premium hanging rope, easy to hang on the rear-view mirror, travel friendly, also works for home, office or wardrobe. Packed in an elegant gift box, it makes a thoughtful gift for new car owners, birthdays, anniversaries and festive occasions. Get the Pack of 3 from Itrawala and enjoy a different fragrance for every drive.', '',
  'Car Perfume', 'Unisex',
  1200, NULL, '{"Pack of 3":{"price":1200}}'::jsonb,
  ARRAY['Pack of 3']::text[], 'Pack of 3', NULL,
  NULL, '{"top":[],"heart":[],"base":[]}'::jsonb,
  '', '', '{}', '{}',
  4.6, 0, NULL,
  false, true, false,
  false, NULL, NULL,
  117
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, tagline = excluded.tagline,
  description = excluded.description, ingredients = excluded.ingredients,
  category = excluded.category, gender = excluded.gender,
  price = excluded.price, compare_at = excluded.compare_at,
  price_by_volume = excluded.price_by_volume, volumes = excluded.volumes,
  featured_volume = excluded.featured_volume, variant_label = excluded.variant_label,
  content_by_volume = excluded.content_by_volume, notes = excluded.notes,
  longevity = excluded.longevity, projection = excluded.projection,
  occasions = excluded.occasions, moods = excluded.moods,
  rating = excluded.rating, reviews_count = excluded.reviews_count,
  badge = excluded.badge, best_seller = excluded.best_seller,
  new_arrival = excluded.new_arrival, trending = excluded.trending,
  amazon_choice = excluded.amazon_choice, amazon_url = excluded.amazon_url,
  video_url = excluded.video_url, position = excluded.position;

delete from public.product_images where product_id in ('h-lavenderous-car-perfume', 'h-oudh-car-perfume', 'h-aqua-cool-car-perfume', 'h-car-perfume-gift-set-pack-of-3');
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-lavenderous-car-perfume', NULL, 'repo', 'product-gallery-3/Lavenderous Car Perfume/1.jpg', 0);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-lavenderous-car-perfume', NULL, 'repo', 'product-gallery-3/Lavenderous Car Perfume/2.jpg', 1);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-lavenderous-car-perfume', NULL, 'repo', 'product-gallery-3/Lavenderous Car Perfume/3.jpg', 2);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-lavenderous-car-perfume', NULL, 'repo', 'product-gallery-3/Lavenderous Car Perfume/4.jpg', 3);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-lavenderous-car-perfume', NULL, 'repo', 'product-gallery-3/Lavenderous Car Perfume/5.jpg', 4);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-oudh-car-perfume', NULL, 'repo', 'product-gallery-3/Oudh Car Perfume/1.jpg', 0);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-oudh-car-perfume', NULL, 'repo', 'product-gallery-3/Oudh Car Perfume/2.jpg', 1);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-oudh-car-perfume', NULL, 'repo', 'product-gallery-3/Oudh Car Perfume/3.jpg', 2);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-oudh-car-perfume', NULL, 'repo', 'product-gallery-3/Oudh Car Perfume/4.jpg', 3);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-oudh-car-perfume', NULL, 'repo', 'product-gallery-3/Oudh Car Perfume/5.jpg', 4);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-aqua-cool-car-perfume', NULL, 'repo', 'product-gallery-3/Aqua Cool Car Perfume/1.jpg', 0);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-aqua-cool-car-perfume', NULL, 'repo', 'product-gallery-3/Aqua Cool Car Perfume/2.jpg', 1);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-aqua-cool-car-perfume', NULL, 'repo', 'product-gallery-3/Aqua Cool Car Perfume/3.jpg', 2);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-aqua-cool-car-perfume', NULL, 'repo', 'product-gallery-3/Aqua Cool Car Perfume/4.jpg', 3);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-aqua-cool-car-perfume', NULL, 'repo', 'product-gallery-3/Aqua Cool Car Perfume/5.jpg', 4);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-car-perfume-gift-set-pack-of-3', NULL, 'repo', 'product-gallery-3/Car Perfume Gift Set/1.jpg', 0);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-car-perfume-gift-set-pack-of-3', NULL, 'repo', 'product-gallery-3/Car Perfume Gift Set/2.jpg', 1);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-car-perfume-gift-set-pack-of-3', NULL, 'repo', 'product-gallery-3/Car Perfume Gift Set/3.jpg', 2);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-car-perfume-gift-set-pack-of-3', NULL, 'repo', 'product-gallery-3/Car Perfume Gift Set/4.jpg', 3);
insert into public.product_images (product_id, volume, source, storage_key, position) values ('h-car-perfume-gift-set-pack-of-3', NULL, 'repo', 'product-gallery-3/Car Perfume Gift Set/5.jpg', 4);

commit;
