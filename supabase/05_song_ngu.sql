-- =========================================================
-- 05 · SONG NGỮ: cột translations (jsonb) cho nội dung hiển thị
--   Dạng: {"en": {"name": "...", "description": "..."}}
--   Trường chưa có bản dịch → web tự hiện bản tiếng Việt.
-- =========================================================
alter table public.products    add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.collections add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.posts       add column if not exists translations jsonb not null default '{}'::jsonb;
alter table public.banners     add column if not exists translations jsonb not null default '{}'::jsonb;

-- ---------- Bản dịch tiếng Anh cho nội dung hiện có ----------
-- Bộ sưu tập
update public.collections set translations = jsonb_build_object('en', jsonb_build_object('name', $t$Lotus & Betel$t$, 'tagline', $t$Our first collection, inspired by the traditional beauty of the lotus and the betel leaf – two familiar symbols of Vietnamese culture.$t$, 'description', $t$Lotus & Betel speaks of the gentle, graceful and tender beauty of Vietnamese women:
- Lotus: evokes the pure, noble beauty of the lotus flower, a symbol of the elegant, gentle and pure character of Vietnamese women.
- Betel: evokes the rustic charm of the betel leaf, bound up with customs, rituals and love of home. A quid of betel is also a symbol of connection, the opening of stories and of romance.
Through it, Nếp hopes each hairpin helps you bring out a gentle purity like a lotus and a tender grace like the Vietnamese betel leaf.$t$, 'quote', $t$Wear a touch of the past, keep the Vietnamese spirit$t$)) where id = '3cab3be7-04dd-4651-8653-2b9d1527e499';
update public.collections set translations = jsonb_build_object('en', jsonb_build_object('name', $t$Apricot & Peach Blossoms$t$, 'tagline', $t$Our second collection, inspired by the pink peach blossoms of the North and the golden apricot blossoms of the South – symbols of spring and good fortune.$t$, 'description', $t$Apricot & Peach Blossoms speaks of growth, good beginnings and wishes of luck for the new year, carried by the two signature flowers of the Vietnamese spring:
- Peach Blossom: a symbol of vitality, growth, love and good beginnings. Its soft pink evokes a feminine, youthful beauty full of life.
- Apricot Blossom: a symbol of luck, fortune, abundance and prosperity. Its brilliant gold carries the hope of a peaceful, plentiful new year.
Through it, Nếp hopes each Apricot Blossom and Peach Blossom hairpin helps you bring out a fresh, gentle beauty like spring flowers, carrying good wishes in every moment.$t$, 'quote', $t$Wear a touch of the past, keep the Vietnamese spirit$t$)) where id = 'c3c284e7-23ae-408a-a91e-f1291bc8f8d8';
update public.collections set translations = jsonb_build_object('en', jsonb_build_object('name', $t$Glaze & Thread$t$, 'tagline', $t$Our third collection, inspired by two traditional Vietnamese crafts: Bát Tràng ceramics and the embroidered Piêu scarves of the Thái people. Different in material, colour and technique, both carry cultural values preserved across generations.$t$, 'description', $t$Inspired by the blue-flower glaze of Bát Tràng ceramics and the embroidery on the Piêu scarves of the Thái people, Glaze & Thread brings two traditional Vietnamese crafts together.

Glaze – Keeping the past

Blue on ivory white recalls the elegant, rustic beauty of Bát Tràng ceramics. Through soft patterns, Glaze expresses respect for long-held values, simple beauty and the refinement of Vietnamese life.

Thread – Preserving identity

Inspired by the colourful embroidery on Piêu scarves, Thread honours the skill, feeling and creativity of Thái women. Each motif is a reminder of the beauty of ethnic identity and of cultural values cherished and passed down through generations.

One side carries the quiet depth of the glaze, the other the vitality of the thread. Through clay and hand painting, Nếp joins these two inspirations in hairpin designs, so that Vietnamese culture is not only kept in memory but lives naturally in your hair, in everyday life.$t$, 'quote', $t$From glaze that keeps the past and thread that holds the Vietnamese soul, Nếp sends a little love of home to your hair.$t$)) where id = 'dc06ce6e-45b0-44b4-ac1e-975f800e226c';
update public.collections set translations = jsonb_build_object('en', jsonb_build_object('name', $t$Shape of the Homeland$t$, 'tagline', $t$Our fourth collection, inspired by the red flag with the yellow star and the wet-rice plant – two familiar symbols of homeland, roots and Vietnamese identity.$t$, 'description', $t$Shape of the Homeland carries love for the homeland, national pride and respect for the simple values that have shaped the country through generations:

- The Vietnamese flag: a symbol of independence, freedom, unity and national pride. Its deep red and golden star carry love for the country and pride in our roots.

- The rice plant: a symbol of wet-rice civilisation, abundance and the hard-working nature of the Vietnamese people. The heavy rice ears recall the simple, bountiful beauty of the countryside and the values nurtured over generations.

Through it, Nếp hopes each hairpin set not only adds grace to your hair, but is also a gentle way to carry the image of home and keep your love and pride in Vietnamese identity.$t$, 'quote', $t$Wear a touch of the past, keep the Vietnamese spirit$t$)) where id = 'b608b57f-386e-4ca5-b81a-30344ffc0316';
update public.collections set translations = jsonb_build_object('en', jsonb_build_object('name', $t$Green Lands$t$, 'tagline', $t$Our fifth collection, inspired by the mountains and waters of the legend of Sơn Tinh and Thủy Tinh, where the majesty of nature meets the depth of Vietnamese folk culture.$t$, 'description', $t$Green Lands speaks of the harmony between people and nature, and of resilience, the wish to reach further and love for the land, through two images:

- Mountains: a symbol of steadiness, endurance and strong will. The green of the forests evokes a calm, peaceful beauty and the lasting life of nature.

- Sea: a symbol of grace, fierce vitality and the wish to reach far. The blue of the ocean evokes an open, free beauty and the endless motion of life.

Through it, Nếp hopes each hairpin set from Green Lands helps you bring out a beauty that is both gentle and graceful, confident and steady, carrying a little of the beauty of the land and the cultural values passed down through generations of Vietnamese people.$t$, 'quote', $t$Wear a touch of the past, keep the Vietnamese spirit$t$)) where id = '21657cef-67cf-40a6-aceb-68b35ad08992';

-- Sản phẩm (CT… = chỉ có cây trâm)
with s as (select $t$🍃 **Material**: air-dry clay, safe and odourless.

🍃 **Size**:
- Hair ring: 7 × 7 cm.
- Hair stick: 18 cm long.

🍃 **Note**: actual size may vary slightly because each piece is handmade.$t$ as m_set, $t$🍃 **Material**: air-dry clay, safe and odourless.

🍃 **Size**:
- Hair stick: 18 cm long.

🍃 **Note**: actual size may vary slightly because each piece is handmade.$t$ as m_stick,
  $t$🍃 **Option 1**: Hair ring with hair stick
1. Gather some hair at the back of your head and pull part of it through the ring.
2. Adjust the ring so it holds the gathered hair.
3. Slide the stick through the ring and your hair to hold it in place.
4. Straighten the hairpin and let the decorative charm hang naturally.

🍃 **Option 2**: Hair stick on its own
1. Gather some hair at the back of your head into a bun or a light twist.
2. Slide the stick through the gathered hair to hold it in place.
3. You can weave the stick through the strands of hair for a firmer hold.
4. Adjust the stick so it sits balanced and straight for your hairstyle.$t$ as u_set, $t$🍃 **Using the hair stick**
1. Gather some hair at the back of your head into a bun or a light twist.
2. Slide the stick through the gathered hair to hold it in place.
3. You can weave the stick through the strands of hair for a firmer hold.
4. Adjust the stick so it sits balanced and straight for your hairstyle.$t$ as u_stick, $t$🍃 **To keep your hairpin beautiful and lasting, Nếp recommends**:
1. Avoid strong knocks, drops or force that could bend or break it.
2. Limit direct contact with water, chemicals, perfume and cosmetics.
3. Don't pull or tug on the flower details or the hanging charm.
4. After use, wipe it gently with a soft cloth and store it in its own box.
5. Keep it away from high heat and humidity.$t$ as care)
update public.products p set translations = jsonb_build_object('en', jsonb_build_object(
  'name', v.name, 'tagline', v.tagline, 'description', v.description,
  'material', case when p.sku like 'CT%' then s.m_stick else s.m_set end,
  'usage',    case when p.sku like 'CT%' then s.u_stick else s.u_set end,
  'care', s.care))
from s, (values
  ('TC0001', $t$Lotus$t$, $t$Lotus – the noble, pure beauty of the lotus flower, making your hair gentler and more elegant.$t$, $t$🍃 The lotus has a serene, noble and pure beauty, like the gentle character of Vietnamese women. Inspired by it, NẾP created the **Lotus** hairpin set:

- Jade-green hair ring: shaped like a soft lotus leaf with natural curves.
- Pink lotus flower: a symbol of pure, gentle beauty.
- Hanging charm: a small lotus motif that adds grace to the piece.

🍃 Lotus helps you bring out an elegant, feminine grace every time you style your hair.$t$),
  ('CT0001', $t$Lotus Hair Stick$t$, $t$Lotus – the noble, pure beauty of the lotus flower, making your hair gentler and more elegant.$t$, $t$🍃 The lotus has a serene, noble and pure beauty, like the gentle character of Vietnamese women. Inspired by it, NẾP created the Lotus hairpin set:

- Pink lotus flower: a symbol of pure, gentle beauty.
- Hanging charm: a small lotus motif that adds grace to the piece.

🍃 Lotus helps you bring out an elegant, feminine grace every time you style your hair.$t$),
  ('TC0002', $t$Betel$t$, $t$Betel – the rustic, tender charm of the Vietnamese betel leaf, making your hair more elegant and graceful.$t$, $t$🍃 In Vietnamese culture, the betel leaf belongs to the betel-and-areca custom – a symbol of devotion, connection and the tender grace of Vietnamese women of old. Inspired by it, NẾP created the Betel hairpin set:

- Deep-green hair ring: shaped like a soft betel leaf with natural veins.
- Fresh-green hair stick: a gentle green, slender and in harmony with the whole piece.
- Hanging charm: a tiny betel leaf for a rustic yet refined accent.

🍃 Betel helps you bring out a gentle, feminine grace, whether you wear an áo dài, traditional Vietnamese dress or everyday clothes.$t$),
  ('CT0002', $t$Betel Hair Stick$t$, $t$Betel – the rustic, tender charm of the Vietnamese betel leaf, making your hair more elegant and graceful.$t$, $t$🍃 In Vietnamese culture, the betel leaf belongs to the betel-and-areca custom – a symbol of devotion, connection and the tender grace of Vietnamese women of old. Inspired by it, NẾP created the Betel hairpin set:

- Fresh-green hair stick: a gentle green, slender and in harmony with the whole piece.
- Hanging charm: a tiny betel leaf for a rustic yet refined accent.

🍃 Betel helps you bring out a gentle, feminine grace, whether you wear an áo dài, traditional Vietnamese dress or everyday clothes.$t$),
  ('TC0003', $t$Apricot Blossom$t$, $t$Apricot Blossom – the brilliant gold of Tết apricot flowers, making your hair fresher and more elegant, with wishes for good fortune.$t$, $t$🍃 The golden apricot blossom is a beloved symbol of spring in southern Vietnam, standing for luck, fortune and prosperity. Inspired by it, NẾP created the Apricot Blossom hairpin set:

- Golden apricot motif: fresh five-petal blossoms, symbols of luck, fortune and good things.
- Elegant white base: lets the gold of the blossoms stand out, for a harmonious, light and refined look.
- Deep-brown stick: rustic and classic, paired with a hanging charm for a graceful accent in your hair.

🍃 Apricot Blossom helps you bring out a fresh, elegant and feminine look every time you style your hair. Whether with an áo dài, traditional Vietnamese dress or everyday clothes, the hairpin is a graceful touch that carries the colours of spring and traditional beauty.$t$),
  ('TC0004', $t$Peach Blossom$t$, $t$Peach Blossom – the soft pink of spring peach flowers, making your hair more feminine, elegant and graceful.$t$, $t$🍃 The peach blossom is a beloved symbol of spring in northern Vietnam, with a soft pink that stands for growth, luck and good beginnings. Inspired by it, NẾP created the Peach Blossom hairpin set:

- Pink peach motif: soft petals in fresh pink, symbols of a feminine, elegant beauty and the life of spring.
- Harmonious colours: gentle tones that bring out the grace of the peach blossom, for a refined and feminine whole.
- Graceful design: the stick is paired with a hanging charm for a soft, flowing accent, like a spring blossom resting in your hair.

🍃 Peach Blossom helps you bring out a gentle, feminine grace every time you style your hair. Whether with an áo dài, traditional Vietnamese dress or everyday clothes, the hairpin is an elegant touch that brings a little spring and traditional Vietnamese beauty to your hair.$t$),
  ('TC0005', $t$Soul of Thread$t$, $t$Soul of Thread – wrapping old embroidery, pinning on identity.$t$, $t$🍃 Inspired by the embroidery of Piêu scarves of the Thái people, Soul of Thread is Nếp's way of keeping the beauty of needle and thread in a clay hairpin. Vivid colours and interwoven motifs recall the beauty of traditional costume as well as the skill, care and feeling of Thái women.

🍃 Through every handmade detail, Nếp expresses respect for cultural beauty preserved through generations.
— Hair ring: a striking diamond shape in red, accented with green and yellow lines and small flowers, recalling the brilliant, delicate embroidery on Piêu scarves.
— Hair stick: rustic black combined with interwoven bands of colour and white flowers, balancing simplicity with traditional colour.
— Charm: a small diamond with a flower motif as the accent, like a little piece of pattern wrapped up, swaying gently as you move.

🍃 With Soul of Thread, Nếp hopes you find not only your own touch of grace for your hair, but also carry with you a little cultural colour and a little feeling from Vietnamese embroidery.$t$),
  ('TC0006', $t$Ceramic Glaze$t$, $t$Ceramic Glaze – an elegant glaze that keeps the Vietnamese soul.$t$, $t$🍃 Inspired by Bát Tràng ceramics, Ceramic Glaze brings the rustic beauty of ivory-white glaze and signature blue patterns to a clay hairpin. Each soft line recalls the familiar ceramics of Vietnamese life, where beauty is built by skilful hands and the care of the craftsperson.

🍃 Through Ceramic Glaze, Nếp hopes to keep the beauty of a traditional craft in a fresh form, closer to everyday life.
— Hair ring: a soft round shape on ivory white, accented with flowing blue floral motifs, recalling the elegance of traditional blue-flower ceramics.
— Hair stick: natural wood tones with simple blue brushwork, balancing rustic beauty with the charm of Vietnamese ceramic patterns.
— Charm: shaped like a small ceramic vase decorated with blue motifs, a miniature of Bát Tràng ceramic art, graceful beside your hair.

🍃 Ceramic Glaze adds a touch of elegance to your hair while carrying a little old-time soul and the simple rhythm of Vietnamese life into every everyday moment.$t$),
  ('TC0007', $t$Crimson$t$, $t$Crimson – deep red with a golden star, carrying national pride and making your hair more graceful and radiant.$t$, $t$🍃 The red flag with the yellow star is a sacred symbol of independence, freedom, unity and the pride of the Vietnamese nation. Out of love for the homeland, NẾP created the Crimson hairpin set:

- Deep red: a symbol of patriotism, resilience and steadfast love for the homeland.
- Golden star: a symbol of unity, pride and the nation's aspiration to rise.
- Red and gold together: recalling the national flag, for a striking, elegant beauty rich in Vietnamese identity.

🍃 Crimson helps you bring out a radiant, graceful and elegant look every time you style your hair. Whether with an áo dài, traditional Vietnamese dress or everyday clothes, the hairpin set is not only an accent for your hair but a gentle way to carry your pride in your homeland.$t$),
  ('TC0008', $t$Golden Season$t$, $t$Golden Season – the simple beauty of ripe rice ears, carrying hopes of abundance and making your hair more graceful and refined.$t$, $t$🍃 The rice plant is a familiar image in Vietnamese life and culture, a symbol of plenty, prosperity and the hard-working nature of the Vietnamese people. Inspired by fields of ripe rice, NẾP created the Golden Season hairpin set:

- Rice-ear motif: recalling heavy ears of grain, symbols of abundance, achievement and good things.
- The gold of ripe rice: a warm, rustic beauty that evokes the fields of home at harvest time.
- The rice-plant image: a tribute to wet-rice civilisation and the cultural values the Vietnamese have kept through generations.

🍃 Golden Season helps you bring out a gentle, graceful and elegant look every time you style your hair. Whether with an áo dài, traditional Vietnamese dress or everyday clothes, the hairpin set is a refined touch that carries the colours of the countryside and the simple beauty of Vietnam.$t$),
  ('TC0009', $t$Mountain Blue$t$, $t$Mountain Blue – the majestic, serene beauty of the mountains, making your hair more elegant with a graceful strength.$t$, $t$🍃 In the legend of Sơn Tinh and Thủy Tinh, the mountains belong to the mountain god, a symbol of steadiness, strong will and the endurance of the Vietnamese people before nature. Inspired by that beauty, NẾP created the Mountain Blue hairpin set:

- Mountain motif: layered mountain ranges, symbols of steadiness, character and inner strength.

- Blue: the deep, serene beauty of mountain forests, bringing a sense of peace, elegance and harmony.

- Lines of nature: the soft lines of the mountain landscape make a whole that is open yet refined, balancing majestic beauty with feminine grace.

🍃 Mountain Blue helps you bring out a calm, elegant and confident beauty every time you style your hair. Whether with an áo dài, traditional Vietnamese dress or everyday clothes, the hairpin set is a refined touch that carries the beauty of green mountains and the resilient spirit of the Vietnamese people.$t$),
  ('TC0010', $t$Ocean Blue$t$, $t$Ocean Blue – the open, flowing beauty of the sea, making your hair gentler, lighter and more captivating.$t$, $t$🍃 In the legend of Sơn Tinh and Thủy Tinh, the sea belongs to the water god, recalling the abundant energy and fierce vitality of nature. Inspired by that beauty, NẾP created the Ocean Blue hairpin set:

- Wave motif: the flowing movement of the sea, a symbol of flexibility, vitality and the spirit of always reaching further.

- Blue: the clear, deep beauty of the ocean, bringing a sense of peace, freshness and elegance.

- Soft lines: inspired by waves rolling one after another, for a harmonious, refined whole that balances the openness of the sea with feminine grace.

🍃 Ocean Blue helps you bring out a gentle, light and free beauty every time you style your hair. Whether with an áo dài, traditional Vietnamese dress or everyday clothes, the hairpin set is a graceful touch that carries the blue of the sea and the beauty of the homeland.$t$)
) as v(sku, name, tagline, description)
where p.sku = v.sku;

-- Bài viết
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$Who is Nếp Cài?$t$, 'excerpt', $t$Some kinds of beauty never grow old – they only wait to be told in a new way. Nếp chose to tell them through hairpins.$t$, 'content', $t$**Nếp Cài** is a brand of handmade clay hairpins, grown from a love of Vietnamese culture and the simple beauty of home.

Nếp loves familiar things – the pink of a lotus, the green of a betel leaf, apricot and peach blossoms every spring. Nếp puts all of them into each hairpin, through lines shaped and painted by hand with care.

The name Nếp Cài has a simple meaning too. "Nếp" is the tradition of a home, of Vietnam. "Cài" is to pin into your hair a little old-time grace and a little longing for familiar things.

Nếp hopes each hairpin that reaches you is not just a pretty little accessory, but a Vietnamese story carried on in your own way.

Because for Nếp, tradition is never far away. It lives in the things we love, the things we cherish and the beauty we choose to keep.

**Nếp Cài – Wear a touch of the past, keep the Vietnamese spirit.**$t$)) where id = 1;
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$What does Nếp Cài nurture?$t$, 'excerpt', $t$Through each small hairpin, Nếp hopes to keep old-time grace alive and let the beauty of Vietnamese culture keep blooming today.$t$, 'content', $t$**Mission – Putting the Vietnamese spirit into every hairpin**

Nếp makes hairpins out of love for the familiar things of home. From a lotus or a branch of apricot blossom to motifs with a Vietnamese mark, Nếp cherishes them and puts them into each hairpin with its own hands.

Nếp hopes a hairpin can be more than an accessory for your hair – a natural way for young people to love and feel proud of their culture.

**Vision – Keeping Vietnamese grace alive**

Nếp dreams that one day, hairpins with Vietnamese beauty will be familiar everyday accessories, without waiting for a festival or an áo dài.

Further still, Nếp hopes these small hairpins travel through many lands and reach many people, carrying the beauty of handcraft and the story of Vietnam.

Nếp keeps making hairpins slowly, gathering each bit of beauty, believing that things made with love will find where they belong.

**Wear a touch of the past, keep the Vietnamese spirit.**$t$)) where id = 2;
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$What does Nếp Cài hold?$t$, 'excerpt', $t$In every hairpin, Nếp puts the beauty of home, the care of skilled hands and a little love for things of old.$t$, 'content', $t$**Vietnam in every hairpin**

From the pink of the lotus and the elegance of blue-flower ceramics to the vivid lines of ethnic motifs, every Nếp hairpin carries a story of home. Nếp hopes this beauty lives not only in memory, but in your hair every day.

**The charm of handmade things**

Each hairpin is shaped from clay and cared for line by line, colour by colour. No two may be exactly alike, but those small differences are what give handcraft its own charm.

**The past in a modern rhythm**

Nếp brings traditional beauty into approachable designs, so a hairpin can add grace to an áo dài, an áo bà ba or everyday outfits.

For Nếp, the value of a hairpin lies not only in how it looks, but in the story it carries and the feelings of the person who chooses to wear it.

**Wear a touch of the past, keep the Vietnamese spirit.**$t$)) where id = 3;
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$The lotus – a flower with a Vietnamese soul$t$, 'excerpt', $t$From humble lotus ponds to every line of the Lotus hairpin, Nếp shares the elegant beauty of the lotus as a gentle story of Vietnamese culture.$t$, 'content', $t$Among all flowers, the lotus has a beauty of its own. Neither showy nor proud, it quietly rises from the mud, greets the sun and spreads its fragrance. From that simple beauty, the lotus has entered the Vietnamese heart across generations.

## The lotus in the Vietnamese soul

From quiet village ponds to ancient pagoda roofs, from folk verses to folk paintings, the lotus appears as a symbol of purity, resilience and peace.

The lotus reminds us of a beauty that does not depend on where we are born, but is nurtured by the values within.


**Lotus – the flower Nếp sends to you**

Loving that humble beauty, Nếp put the image of the lotus into the Lotus hairpin set. Each petal is shaped by hand and each shade of pink cherished, so the elegance of the lotus lingers on every little hairpin.

Nếp hopes Lotus not only adorns your hair, but is a little piece of Vietnamese culture you carry through ordinary days.

So however hurried the city may be, you can still pin a lotus in your hair and carry a little peace of your own.$t$)) where id = 4;
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$How Nếp Cài makes handmade clay hairpins$t$, 'excerpt', $t$From a simple lump of clay, through shaping, painting and drying, a Nếp hairpin slowly takes form. Nếp invites you on this small journey to understand the values in each handmade piece.$t$, 'content', $t$## From clay to hairpin – Nếp's handcraft story

Every Nếp hairpin starts with simple things: a little clay, a few colours and patient hands. With air-dry clay that needs no kiln or heat, Nếp lets time help shape the beauty of each hairpin.

**01. Shaping the clay**

From soft clay, Nếp gently kneads and shapes each hairpin. Petals, lines and motifs inspired by Vietnamese culture slowly appear by hand.

**02. Drying with time**

Once shaped, the hairpins dry naturally for 1–2 days. Nếp is in no hurry, patiently waiting for the clay to set and harden.

**03. Painting, giving it a soul**

When the clay is dry, Nếp begins adding colour line by line. Each brushstroke carries a little feeling, bringing the cultural motifs to life. The hairpins then rest another 1–2 days for the paint to dry completely.

**04. Glazing to protect**

A glossy coat is added for water resistance and to protect the colours and the tiny motifs Nếp painted so carefully.

**05. Ready for you**

After days of shaping, drying and painting, the hairpin is ready to come to you.

Every clay hairpin has its own lines – no two are exactly the same. That is the charm of things made by hand.

Nếp hopes that when you wear it, you carry not just an accessory, but also feel a little of the care put into every small detail.$t$)) where id = 5;
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$Hairpins and the áo dài$t$, 'excerpt', $t$A flowing áo dài and a hairpin resting lightly in your hair. Nếp shares a few tips so these two Vietnamese beauties meet in harmony and grace.$t$, 'content', $t$## A hairpin to complete your áo dài

*Some kinds of beauty become even more charming side by side. The áo dài and the hairpin are like that: a gently flowing dress, a hairpin nestled in your hair – just enough to evoke a very Vietnamese grace.*

**Match the hairpin to the dress**

With a single-colour áo dài, Nếp suggests a hairpin with floral motifs or bold colours as an accent.

If the dress already has many patterns, a hairpin in soft tones with simple lines is the more harmonious choice.

**Gather your hair, add the hairpin**

A low bun at the nape feels elegant, a high bun adds a youthful touch, and a half-up bun keeps things soft and natural.

No need to overthink it – a single hairpin is enough to give your hair its own signature.

**A little Vietnamese colour with Nếp**

Inspired by nature and Vietnamese culture, Nếp's handmade hairpins carry lines and colours cherished by hand.

Nếp hopes that whenever you wear an áo dài, a small hairpin adds a gentle finishing touch, letting traditional beauty shine in your own way.$t$)) where id = 6;
update public.posts set translations = jsonb_build_object('en', jsonb_build_object('title', $t$The hairpin – a touch of grace, a thousand years of culture$t$, 'excerpt', $t$From an ornament of the ancients to a contemporary accessory, the hairpin carries special cultural values. Discover the story behind this small piece with Nếp Cài.$t$, 'content', $t$## The hairpin – a mark of Vietnamese culture

More than a way to hold or adorn hair, the hairpin keeps stories of customs, art and national identity. It is also the inspiration that started Nếp Cài's creative journey.

**1. A history of Vietnamese hairpins**

Since the Đông Sơn culture, bronze hairpins have been part of the lives of the ancient Vietnamese. Through the ages, hairpins were made from many materials such as wood, silver and gold, with ever more refined lines.
From folk life to royal culture, the hairpin was not only jewellery but a reflection of each era's sense of beauty.


**2. The cultural meaning of the hairpin**

In every ethnic community the hairpin has its own story. For the Black Thái people, the hairpin is tied to the Tẳng cẩu ceremony, which marks an important milestone in married life.
The diversity of customs, colours and motifs among Vietnam's ethnic groups has inspired Nếp Cài to create designs with a local identity.


**3. The hairpin in modern life**

Today, the hairpin is no longer limited to traditional dress; it has become an accessory that expresses personal style.
At Nếp Cài, motifs inspired by the costumes and headscarves of ethnic groups are translated into clay, creating handmade hair sticks and hair rings with a contemporary feel.
Each design tells a cultural story through colour, form and hands.


## Preserving culture through small things
For Nếp Cài, culture lives not only in preserved artefacts, but in the things we use every day.
A hairpin in your hair can also be a way to carry a part of Vietnamese identity.

*Nếp Cài – Letting cultural beauty live in every day.*$t$)) where id = 8;
