// Service pages that go with the older ones: kitchens, majlis furniture, doors, shop fitting and more.
// The same kind of words as furniturePages.js, which joins them to its own list. To take a service
// off the site, delete its block here, its article in data/guides/ and its line in navigation.js.
// `inMenu` is the division of the header menu it belongs to.

const p = (to, inMenu, label, title, description, rest) => ({ to, inMenu, label, title, description, picture: to.slice(1).replace(/-qatar$/, ""), ...rest });

export const morePages = [
  p("/custom-kitchens-qatar", "/furniture-qatar", ["Custom Kitchens", "مطابخ حسب الطلب"], ["Custom Kitchen Cabinets in Qatar", "تفصيل مطابخ وخزائن مطبخ في قطر"],
    ["Made-to-measure kitchens in Doha: straight, L and U shape, islands and tall units in MDF, plywood or aluminium. Design yours in 3D and get a price.", "مطابخ مفصلة على المقاس في الدوحة: مستقيمة وحرف L وU مع جزيرة ووحدات طويلة من MDF أو الأبلكاش أو الألمنيوم. صمّم مطبخك بعرض ثلاثي الأبعاد واطلب السعر."], {
      heading: ["A kitchen cut to your walls", "مطبخ مفصل على جدرانك"],
      intro: ["We measure the room, agree the layout with you, build the cabinets and fit them with the worktop, sink and handles. Start from one of these designs and change the colours, doors and sizes yourself.", "نأخذ مقاسات الغرفة ونتفق معك على التوزيع ثم نصنع الخزائن ونركبها مع السطح والحوض والمقابض. ابدأ من أحد هذه التصاميم وغيّر الألوان والدرف والمقاسات بنفسك."],
      types: [
        ["run-kitchen-l", ["L-shaped", "حرف L"], ["Uses one corner and leaves the middle of the room free. Suits most flats.", "يستغل زاوية واحدة ويترك وسط الغرفة خالياً، ويناسب معظم الشقق."]],
        ["run-kitchen-u", ["U-shaped", "حرف U"], ["Three sides of worktop and storage, for a closed kitchen where one or two people cook.", "ثلاثة جوانب للعمل والتخزين في مطبخ مغلق يطبخ فيه شخص أو اثنان."]],
        ["run-kitchen-line", ["Straight", "مستقيم"], ["One wall only. The least work to fit, and good for open-plan rooms.", "جدار واحد فقط، أسهل في التركيب ومناسب للمساحات المفتوحة."]],
        ["islandmarble", ["With an island", "مع جزيرة"], ["Needs about one metre of walking space on every side of the island.", "تحتاج الجزيرة إلى نحو متر واحد للمرور من كل جانب."]],
        ["ovenwall", ["Tall oven wall", "جدار أفران طويل"], ["Oven, microwave and fridge at eye level, with storage to the ceiling.", "الفرن والميكروويف والثلاجة بمستوى النظر مع تخزين حتى السقف."]],
        ["kitchenclassic", ["Classic doors", "درف كلاسيكية"], ["Framed doors with small handles, painted in any colour.", "درف بإطار ومقابض صغيرة مدهونة بأي لون."]],
      ],
      choose: [
        [["Cabinet material", "مادة الخزائن"], ["Plywood and aluminium stand up to water better than MDF. Many people use plywood or aluminium for the sink unit and MDF for the rest.", "الأبلكاش والألمنيوم يتحملان الماء أكثر من MDF. كثيرون يختارون الأبلكاش أو الألمنيوم لوحدة الحوض وMDF للباقي."]],
        [["Worktop", "السطح"], ["Granite and quartz take daily use and are easy to wipe. Marble looks fine but lemon and vinegar mark it.", "الجرانيت والكوارتز يتحملان الاستخدام اليومي وسهلا التنظيف. الرخام جميل لكن الليمون والخل يتركان أثراً عليه."]],
        [["Before we measure", "قبل أخذ المقاسات"], ["Know your cooker, fridge and hood sizes, and where the water, drain and power points are.", "اعرف مقاسات الموقد والثلاجة والشفاط وأماكن الماء والتصريف والكهرباء."]],
      ],
    }),
  p("/majlis-furniture-qatar", "/furniture-qatar", ["Majlis Furniture", "أثاث المجالس"], ["Majlis Seating and Furniture in Qatar", "تفصيل مجالس وجلسات عربية في قطر"],
    ["Majlis seating made for your room in Doha: raised or floor seating, L and U shape, in the fabric you choose, with tables and TV wall. See it in 3D.", "مجالس مفصلة على مقاس غرفتك في الدوحة: مرتفعة أو أرضية، حرف L وU، بالقماش الذي تختاره مع الطاولات وجدار التلفزيون. شاهدها بعرض ثلاثي الأبعاد."], {
      heading: ["Seating that follows your walls", "جلسة تتبع جدران مجلسك"],
      intro: ["A majlis is made to the exact length of its walls, so no space is lost in the corners. Choose the height, the shape and the fabric, then send us the design.", "يُصنع المجلس على طول الجدران بالضبط فلا تضيع الزوايا. اختر الارتفاع والشكل والقماش ثم أرسل إلينا التصميم."],
      types: [
        ["run-seat-u", ["U-shaped majlis", "مجلس حرف U"], ["Seating on three walls, so guests face each other.", "جلسة على ثلاثة جدران يتقابل فيها الضيوف."]],
        ["run-seat-l", ["L-shaped majlis", "مجلس حرف L"], ["Two walls of seating, with the other side free for a TV or a door.", "جلسة على جدارين مع ترك الجهة الأخرى للتلفزيون أو الباب."]],
        ["floormajlis", ["Arabic floor seating", "جلسة عربية أرضية"], ["Low mattresses, back cushions and arm rests, for a traditional room or a tent.", "مراتب منخفضة ومساند للظهر واليد لغرفة تراثية أو خيمة."]],
        ["run-seat-u-gold", ["Cream and gold", "كريمي وذهبي"], ["A formal majlis with gold details for receiving guests.", "مجلس رسمي بتفاصيل ذهبية لاستقبال الضيوف."]],
        ["majlisroyal", ["Royal chair", "كرسي ملكي"], ["A single high chair for the head of the room.", "كرسي مرتفع لصدر المجلس."]],
        ["set-majlis", ["Complete majlis", "مجلس كامل"], ["Seating, TV wall, tables, rug and lighting designed together.", "الجلسة وجدار التلفزيون والطاولات والسجاد والإضاءة في تصميم واحد."]],
      ],
      choose: [
        [["Seat height", "ارتفاع الجلسة"], ["Floor seating is 15 to 25 cm high. For older guests, 40 to 45 cm is easier to stand up from.", "الجلسة الأرضية من 15 إلى 25 سم. ولكبار السن يسهل النهوض من ارتفاع 40 إلى 45 سم."]],
        [["Fabric", "القماش"], ["Ask for a sample and rub it. Woven fabrics hide marks better than plain velvet, and removable covers can be washed.", "اطلب عينة وافركها. الأقمشة المنسوجة تخفي الآثار أكثر من المخمل السادة، والأغطية القابلة للفك يمكن غسلها."]],
        [["Foam", "الإسفنج"], ["Firm, dense foam keeps its shape under daily use. Ask for the density in writing.", "الإسفنج الكثيف المتماسك يحافظ على شكله مع الاستخدام اليومي. اطلب الكثافة مكتوبة."]],
      ],
    }),
  p("/sofa-repair-upholstery-qatar", "/furniture-qatar", ["Sofa Repair & Upholstery", "تنجيد وإصلاح الكنب"], ["Sofa Repair and Upholstery in Qatar", "تنجيد وإصلاح الكنب في قطر"],
    ["New fabric, foam and springs for sofas, majlis, dining and office chairs in Doha. Send a photo on WhatsApp and get an idea of the price.", "قماش وإسفنج ونوابض جديدة للكنب والمجالس وكراسي الطعام والمكاتب في الدوحة. أرسل صورة على واتساب لمعرفة السعر التقريبي."], {
      heading: ["Keep the frame, change the rest", "احتفظ بالهيكل وغيّر الباقي"],
      intro: ["A strong wooden frame can be covered again several times. We change the fabric, the foam or the springs, and mend loose legs and arms.", "الهيكل الخشبي القوي يمكن تنجيده عدة مرات. نغير القماش أو الإسفنج أو النوابض ونصلح الأرجل والأذرع المرتخية."],
      types: [
        ["sofa3", ["Sofas", "الكنب"], ["New covers and foam, or only the seat cushions when the back is still good.", "أغطية وإسفنج جديد، أو وسائد الجلوس فقط إن كان الظهر سليماً."]],
        ["majlisu", ["Majlis seating", "جلسات المجالس"], ["Long seats and back cushions covered again in one matching fabric.", "إعادة تنجيد الجلسات الطويلة والمساند بقماش واحد متناسق."]],
        ["dining", ["Dining chairs", "كراسي الطعام"], ["Seat pads are quick to change. Bring one chair and choose the fabric.", "تغيير وسائد المقاعد سريع. أحضر كرسياً واحداً واختر القماش."]],
        ["execchair", ["Office chairs", "كراسي المكتب"], ["Worn arm pads, seats and covers, for one chair or a whole office.", "تغيير مساند اليد والمقاعد والأغطية البالية لكرسي واحد أو مكتب كامل."]],
        ["tuftedbed", ["Headboards", "ظهر السرير"], ["Plain, lined or buttoned headboards in fabric or leatherette.", "ظهر سرير سادة أو مخطط أو كابيتونيه بالقماش أو الجلد الصناعي."]],
        ["booth", ["Restaurant seats", "مقاعد المطاعم"], ["Benches and booths in fabric that can be wiped clean.", "مقاعد وجلسات بقماش يسهل مسحه."]],
      ],
      choose: [
        [["Repair or buy new?", "إصلاح أم شراء جديد؟"], ["Push the arms and lift one corner. If the frame does not twist or creak, new fabric is usually worth it.", "ادفع الأذرع وارفع إحدى الزوايا. إن لم يلتوِ الهيكل أو يصدر صوتاً فالتنجيد غالباً يستحق."]],
        [["How much fabric", "كمية القماش"], ["A sofa for three often takes 10 to 14 metres of fabric 140 cm wide. Patterns that must match need more.", "كنبة ثلاثة مقاعد تحتاج غالباً من 10 إلى 14 متراً بعرض 140 سم، والنقوش المتطابقة تحتاج أكثر."]],
        [["What to send us", "ماذا ترسل لنا"], ["A photo from the front, one from the back, and the length of the seat.", "صورة من الأمام وأخرى من الخلف وطول المقعد."]],
      ],
    }),
  p("/wooden-doors-qatar", "/flooring-interior-qatar", ["Wooden Doors", "الأبواب الخشبية"], ["Wooden Doors Made to Measure in Qatar", "تفصيل أبواب خشبية في قطر"],
    ["Interior and main doors in solid wood, veneer or painted MDF for homes and offices in Doha, with frame, lock and handle. Design your door in 3D.", "أبواب داخلية ورئيسية من الخشب الصلب أو القشرة أو MDF المدهون للمنازل والمكاتب في الدوحة مع الإطار والقفل والمقبض. صمّم بابك بعرض ثلاثي الأبعاد."], {
      heading: ["The door, the frame and the lock", "الباب والإطار والقفل"],
      intro: ["Send the size of the opening and a photo. We make the leaf and the frame together, so the gaps are even, and fit the hinges, lock and handle.", "أرسل مقاس الفتحة وصورة. نصنع الدرفة والإطار معاً لتكون الفواصل متساوية ونركب المفصلات والقفل والمقبض."],
      types: [
        ["wooddoor", ["Room door", "باب غرفة"], ["Flush or with panels, in veneer or paint. Usually 80 to 90 cm wide.", "سادة أو بألواح، بقشرة خشب أو دهان، وعرضه عادة من 80 إلى 90 سم."]],
        ["doubledoor", ["Double villa door", "باب فيلا مزدوج"], ["A main entrance in solid wood, with a strong lock and side handles.", "مدخل رئيسي من الخشب الصلب بقفل قوي ومقابض جانبية."]],
        ["archdoor", ["Arched Arabic door", "باب عربي مقوس"], ["A curved top and carved patterns for a majlis or an entrance.", "أعلى مقوس ونقوش محفورة للمجلس أو المدخل."]],
        ["pivotdoor", ["Slatted entrance door", "باب مدخل بشرائح"], ["A wide modern door with vertical wooden slats.", "باب حديث عريض بشرائح خشبية عمودية."]],
        ["barndoor", ["Sliding door", "باب منزلق"], ["Hangs on a rail outside the wall, where a door has no room to swing.", "يعلق على سكة خارج الجدار حيث لا مجال لفتح الباب."]],
        ["mashrabiya", ["Mashrabiya screen", "مشربية"], ["A carved screen that lets light and air through.", "حاجز محفور يسمح بمرور الضوء والهواء."]],
      ],
      choose: [
        [["Solid wood or MDF", "خشب صلب أم MDF"], ["Solid wood suits a main door. For rooms, veneered or painted MDF stays flat and costs less.", "الخشب الصلب مناسب للباب الرئيسي. وللغرف يبقى MDF بالقشرة أو الدهان مستوياً وبتكلفة أقل."]],
        [["Bathrooms", "الحمامات"], ["Ask for a sealed bottom edge, or choose WPC or aluminium, because water swells ordinary MDF.", "اطلب عزل الحافة السفلية أو اختر WPC أو الألمنيوم لأن الماء ينفخ MDF العادي."]],
        [["Which way it opens", "اتجاه الفتح"], ["Tell us if the hinges are on the left or right when you pull the door towards you.", "أخبرنا هل المفصلات على اليمين أم اليسار عندما تسحب الباب نحوك."]],
      ],
    }),
  p("/epoxy-flooring-qatar", "/flooring-interior-qatar", ["Epoxy Flooring", "أرضيات الإيبوكسي"], ["Epoxy Flooring for Garages, Shops and Stores in Qatar", "أرضيات إيبوكسي للكراجات والمحلات والمخازن في قطر"],
    ["Seamless epoxy floors in Doha for garages, warehouses, kitchens, clinics and showrooms. Plain, flake or anti-slip, laid on prepared concrete.", "أرضيات إيبوكسي بلا فواصل في الدوحة للكراجات والمخازن والمطابخ والعيادات والمعارض. سادة أو بحبيبات أو مانعة للانزلاق على خرسانة مجهزة."], {
      heading: ["One smooth floor without joints", "أرضية ملساء بلا فواصل"],
      intro: ["Epoxy is a resin that hardens on the concrete. It is easy to wash and has no joints for dirt. The result depends on the preparation: we grind the floor, fill the cracks and check that it is dry first.", "الإيبوكسي مادة راتنجية تتصلب فوق الخرسانة، سهلة الغسل وبلا فواصل تجمع الأوساخ. وتعتمد النتيجة على التجهيز: نجلخ الأرضية ونملأ الشقوق ونتأكد من جفافها أولاً."],
      types: [
        ["garage", ["Garages and parking", "الكراجات والمواقف"], ["A thicker coat with grip, in grey or two colours with parking lines.", "طبقة أسمك مانعة للانزلاق باللون الرمادي أو لونين مع خطوط المواقف."]],
        ["home-shop", ["Shops and showrooms", "المحلات والمعارض"], ["A shiny self-levelling floor in one colour that makes the room brighter.", "أرضية لامعة ذاتية التسوية بلون واحد تزيد إضاءة المكان."]],
        ["home-restaurant", ["Kitchens and restaurants", "المطابخ والمطاعم"], ["Anti-slip grains and a curved edge at the wall, so the floor can be washed down.", "حبيبات مانعة للانزلاق وحافة منحنية عند الجدار ليسهل غسل الأرضية."]],
        ["tawlawork", ["Workshops and stores", "الورش والمخازن"], ["Made for trolleys and heavy shelves. Colours can mark walking lanes.", "مناسبة للعربات والرفوف الثقيلة، ويمكن تحديد الممرات بالألوان."]],
      ],
      choose: [
        [["Is the concrete ready?", "هل الخرسانة جاهزة؟"], ["New concrete needs about 28 days to dry. Tape a plastic sheet on it overnight: drops under it mean it is still damp.", "تحتاج الخرسانة الجديدة نحو 28 يوماً لتجف. ألصق قطعة بلاستيك ليلة كاملة: وجود قطرات تحتها يعني أنها ما زالت رطبة."]],
        [["In the sun", "تحت الشمس"], ["Ordinary epoxy turns yellow outdoors. Ask for a polyurethane top coat where the sun reaches it.", "الإيبوكسي العادي يصفر في الخارج. اطلب طبقة نهائية من البولي يوريثان حيث تصل الشمس."]],
        [["Time", "المدة"], ["Allow two to four days, then about a week before heavy cars or shelves go on it.", "احسب من يومين إلى أربعة أيام، ثم نحو أسبوع قبل وضع السيارات أو الرفوف الثقيلة."]],
      ],
    }),
  p("/shop-fit-out-qatar", "/construction-maintenance-qatar", ["Shop & Restaurant Fit-Out", "تجهيز المحلات والمطاعم"], ["Shop, Cafe and Salon Fit-Out in Qatar", "تجهيز المحلات والمقاهي والصالونات في قطر"],
    ["Complete shop fit-out in Doha: partitions, ceiling, lights, flooring, counter, shelves and sign by one team. Try your shop in 3D before work starts.", "تجهيز كامل للمحلات في الدوحة: القواطع والسقف والإنارة والأرضية والكاونتر والرفوف واللوحة بفريق واحد. جرّب محلك بعرض ثلاثي الأبعاد قبل البدء."], {
      heading: ["From an empty unit to opening day", "من محل فارغ إلى يوم الافتتاح"],
      intro: ["We draw the shop with you, then do the electrical work, ceiling, floor, counter, shelves and sign in the right order. One team means one programme and one price.", "نرسم المحل معك ثم ننفذ الكهرباء والسقف والأرضية والكاونتر والرفوف واللوحة بالترتيب الصحيح. فريق واحد يعني جدولاً واحداً وسعراً واحداً."],
      types: [
        ["set-perfume", ["Perfume shop", "محل عطور"], ["Lit wall shelves, a tester counter and gold details.", "رفوف جدارية مضاءة وكاونتر تجربة وتفاصيل ذهبية."]],
        ["set-fashion", ["Clothes and abaya shop", "محل ملابس وعبايات"], ["Rails, a fitting room, mirrors and a cash desk.", "علاقات وغرفة قياس ومرايا ومكتب دفع."]],
        ["set-cafe", ["Coffee shop", "مقهى"], ["Counter, menu wall and seating that can be wiped clean.", "كاونتر وجدار قائمة وجلسات سهلة التنظيف."]],
        ["home-restaurant", ["Restaurant", "مطعم"], ["The dining room, kitchen and washing area planned together.", "تخطيط الصالة والمطبخ ومنطقة الغسل معاً."]],
        ["home-salon", ["Salon or barber", "صالون أو حلاق"], ["Stations with mirrors and light, a washing chair and a waiting area.", "محطات بمرايا وإضاءة وكرسي غسيل ومنطقة انتظار."]],
        ["pharmacy", ["Pharmacy", "صيدلية"], ["Closed and open shelves behind a clear counter.", "رفوف مغلقة ومفتوحة خلف كاونتر واضح."]],
      ],
      choose: [
        [["Landlord and permits", "المالك والتصاريح"], ["Malls and buildings want drawings approved before work, and food shops have extra rules. Ask for the list before you sign the lease.", "المجمعات والمباني تطلب اعتماد الرسومات قبل العمل، ولمحلات الطعام شروط إضافية. اطلب القائمة قبل توقيع العقد."]],
        [["Power and water", "الكهرباء والماء"], ["Check the electrical load, the drain and the AC of the unit first. They decide where the kitchen or the wash basins can go.", "افحص الحمل الكهربائي والتصريف والتكييف أولاً، فهي تحدد مكان المطبخ أو المغاسل."]],
        [["Order the sign early", "اطلب اللوحة مبكراً"], ["Signs often need their own approval, so start them with the drawings.", "اللوحات تحتاج غالباً موافقة خاصة، فابدأ بها مع الرسومات."]],
      ],
    }),
  p("/steel-structures-qatar", "/aluminium-glass-metal-works-qatar", ["Steel Structures & Sheds", "الهياكل الحديدية والمظلات"], ["Steel Structures, Sheds and Mezzanines in Qatar", "هياكل حديدية وشبرات وميزانين في قطر"],
    ["Steel fabrication in Doha: sheds, mezzanine floors, canopies, stairs, frames and guard rooms, cut and welded in the workshop and bolted on site.", "أعمال حديد في الدوحة: شبرات وميزانين ومظلات وسلالم وإطارات وغرف حراسة، تُقص وتُلحم في الورشة وتُركب في الموقع."], {
      heading: ["Welded in the workshop, fixed at your site", "لحام في الورشة وتركيب في موقعك"],
      intro: ["We measure, make a drawing for you to approve, then cut, weld and paint the steel. Structures that carry people or stock need an engineer's calculation, and we tell you when that is so.", "نأخذ المقاسات ونجهز رسماً لاعتمادك ثم نقص الحديد ونلحمه وندهنه. الهياكل التي تحمل أشخاصاً أو بضائع تحتاج حسابات مهندس ونخبرك متى يلزم ذلك."],
      types: [
        ["carportdouble", ["Canopies and shades", "المظلات"], ["Steel arms with fabric or sheet, for cars, doors and yards.", "أذرع حديد مع قماش أو صاج للسيارات والأبواب والساحات."]],
        ["entrancecanopy", ["Entrance canopy", "مظلة مدخل"], ["Steel and glass over a door, fixed to the wall.", "حديد وزجاج فوق الباب مثبتان على الجدار."]],
        ["stairs", ["Steel stairs", "سلالم حديد"], ["Straight or turning, with steel, wood or stone steps.", "مستقيمة أو ملتفة بدرجات من الحديد أو الخشب أو الحجر."]],
        ["spiral", ["Spiral stairs", "سلم حلزوني"], ["For roofs and small spaces, about 1.5 metres across.", "للأسطح والمساحات الصغيرة بقطر نحو 1.5 متر."]],
        ["cabin", ["Site cabins", "كبائن المواقع"], ["Insulated rooms for offices, stores and staff.", "غرف معزولة للمكاتب والتخزين والموظفين."]],
        ["guardhouse", ["Guard rooms", "غرف الحراسة"], ["Small cabins with windows on all sides, power and AC.", "كبائن صغيرة بنوافذ من كل الجهات مع كهرباء وتكييف."]],
      ],
      choose: [
        [["Rust", "الصدأ"], ["The air near the sea eats steel. Ask for galvanised steel, or two coats of primer under the paint.", "الهواء قرب البحر يؤثر على الحديد. اطلب حديداً مجلفناً أو طبقتي أساس تحت الدهان."]],
        [["Permission", "الموافقات"], ["Roof rooms, mezzanines and boundary changes can need municipal approval. Check before you order.", "غرف السطح والميزانين وتعديل السور قد تحتاج موافقة البلدية. تأكد قبل الطلب."]],
        [["Wind", "الرياح"], ["Shades lift in a storm. The base plates and bolts matter as much as the frame.", "المظلات ترتفع مع العواصف، فالقواعد والبراغي لا تقل أهمية عن الهيكل."]],
      ],
    }),
  p("/window-film-qatar", "/aluminium-glass-metal-works-qatar", ["Window Film", "أفلام النوافذ"], ["Window Film and Frosted Glass Stickers in Qatar", "أفلام النوافذ وتغبيش الزجاج في قطر"],
    ["Heat, privacy and frosted film for homes, offices and shops in Doha. Cooler rooms, less glare, and your logo cut into frosted glass.", "أفلام عزل حراري وخصوصية وتغبيش للمنازل والمكاتب والمحلات في الدوحة. غرف أبرد ووهج أقل وشعارك مقصوص على الزجاج."], {
      heading: ["Change the glass without changing the window", "غيّر الزجاج دون تغيير النافذة"],
      intro: ["Film goes on the glass you have. It can hold back heat, hide the inside or carry your name. We clean the glass, fix the film with water and trim it to the frame.", "يوضع الفيلم على زجاجك الحالي ليخفف الحرارة أو يحجب الداخل أو يحمل اسمك. ننظف الزجاج ونثبت الفيلم بالماء ونقصه على الإطار."],
      types: [
        ["frenchwindow", ["Heat film for homes", "عزل حراري للمنازل"], ["A light or mirrored film on windows that face the afternoon sun.", "فيلم فاتح أو عاكس للنوافذ المواجهة لشمس العصر."]],
        ["partition", ["Frosted office glass", "زجاج مكاتب مغبش"], ["Full frost, or a band at eye level, for meeting rooms.", "تغبيش كامل أو شريط بمستوى النظر لغرف الاجتماعات."]],
        ["shopfront", ["Shop windows", "واجهات المحلات"], ["Logos, opening hours and offers in cut vinyl.", "الشعار وساعات العمل والعروض بالفينيل المقصوص."]],
        ["shower", ["Bathroom privacy", "خصوصية الحمام"], ["Frosted film made for damp rooms.", "فيلم مغبش مناسب للأماكن الرطبة."]],
      ],
      choose: [
        [["Seeing in at night", "الرؤية ليلاً"], ["Mirror film hides the room by day only. At night, with the lights on, people can see in, so keep a curtain.", "الفيلم العاكس يحجب الداخل نهاراً فقط. أما ليلاً مع الإضاءة فيمكن الرؤية من الخارج، فاحتفظ بالستارة."]],
        [["Double glass", "الزجاج المزدوج"], ["Dark film on the inside can heat double glazing until it cracks. Tell us which glass you have.", "الفيلم الداكن من الداخل قد يسخن الزجاج المزدوج حتى يتشقق. أخبرنا بنوع زجاجك."]],
        [["After fitting", "بعد التركيب"], ["Small water marks dry in one to four weeks. Do not wash the glass for about 30 days.", "آثار الماء الصغيرة تجف خلال أسبوع إلى أربعة أسابيع. لا تغسل الزجاج نحو 30 يوماً."]],
      ],
    }),
  p("/landscaping-artificial-grass-qatar", "/tents-outdoor-works-qatar", ["Landscaping & Artificial Grass", "تنسيق الحدائق والعشب الصناعي"], ["Landscaping and Artificial Grass in Qatar", "تنسيق حدائق وعشب صناعي في قطر"],
    ["Gardens, roofs and balconies in Doha: artificial grass, paving, planters, seating, shade and lighting that suit the heat. Plan yours in 3D.", "حدائق وأسطح وشرفات في الدوحة: عشب صناعي ورصف وأحواض زرع وجلسات وظل وإنارة تناسب الحر. خطّط حديقتك بعرض ثلاثي الأبعاد."], {
      heading: ["A yard you can use in the evening", "حديقة تستمتع بها في المساء"],
      intro: ["We level the ground, lay the paving and the grass, then add planters, seating, shade and lights. Little watering is needed, and the work can be done in stages.", "نسوي الأرض ونركب الرصف والعشب ثم نضيف الأحواض والجلسات والظل والإنارة. تحتاج إلى ري قليل ويمكن تنفيذها على مراحل."],
      types: [
        ["set-garden", ["Garden sitting area", "جلسة حديقة"], ["Grass or paving with a sofa, a table and warm lights.", "عشب أو رصف مع كنبة وطاولة وإضاءة دافئة."]],
        ["verticalgarden", ["Green wall", "جدار أخضر"], ["Artificial plants on panels, for a balcony or a shop front.", "نباتات صناعية على ألواح للشرفة أو واجهة المحل."]],
        ["fountain", ["Fountain", "نافورة"], ["Water in the middle of a yard or beside the entrance.", "ماء في وسط الساحة أو بجانب المدخل."]],
        ["set-pool", ["Beside the pool", "حول المسبح"], ["Non-slip paving, loungers and planters.", "رصف مانع للانزلاق وكراسي استرخاء وأحواض زرع."]],
        ["planterdivider", ["Planter dividers", "فواصل أحواض"], ["Planters with a trellis that give privacy without a wall.", "أحواض مع تعريشة تمنح الخصوصية بلا جدار."]],
        ["swingset", ["Children's corner", "ركن الأطفال"], ["Soft grass with a swing or a slide on a flat base.", "عشب ناعم مع أرجوحة أو زحليقة على قاعدة مستوية."]],
      ],
      choose: [
        [["Grass in the sun", "العشب تحت الشمس"], ["Artificial grass gets hot at midday. Light colours, shade and a quick rinse help before children play.", "العشب الصناعي يسخن ظهراً. الألوان الفاتحة والظل ورشه بالماء تساعد قبل لعب الأطفال."]],
        [["Drainage", "التصريف"], ["Water must run off. We check the slope before anything is laid, above all on roofs.", "يجب أن يتصرف الماء. نفحص الميل قبل التركيب خصوصاً على الأسطح."]],
        [["Plants that live here", "نباتات تعيش هنا"], ["Bougainvillea, date palm, desert rose and aloe take the heat with little water.", "الجهنمية والنخيل ووردة الصحراء والصبار تتحمل الحر بماء قليل."]],
      ],
    }),
  p("/sign-boards-qatar", "/events-exhibitions-qatar", ["Sign Boards & 3D Letters", "اللوحات والحروف البارزة"], ["Sign Boards and 3D Letters in Qatar", "لوحات محلات وحروف بارزة في قطر"],
    ["Shop signs, lit 3D letters, light boxes, direction signs and office name plates in Doha, designed, made and fixed. Design your sign online.", "لوحات محلات وحروف بارزة مضيئة وصناديق ضوئية ولوحات إرشادية ولوحات مكاتب في الدوحة، تصميم وتصنيع وتركيب. صمّم لوحتك على الموقع."], {
      heading: ["A sign people can read from the road", "لوحة تُقرأ من الشارع"],
      intro: ["Send your logo and a photo of the front. We show the sign on your own building, agree the size and the light, then make and fix it.", "أرسل شعارك وصورة للواجهة. نعرض اللوحة على مبناك ونتفق على المقاس والإضاءة ثم نصنعها ونركبها."],
      types: [
        ["shopsign", ["Shop front sign", "لوحة واجهة محل"], ["A panel across the front with the name in Arabic and English.", "لوحة بعرض الواجهة تحمل الاسم بالعربية والإنجليزية."]],
        ["channelletters", ["Lit letters", "حروف مضيئة"], ["Each letter is a small box with LED inside.", "كل حرف صندوق صغير بداخله إضاءة LED."]],
        ["projectingsign", ["Projecting sign", "لوحة جانبية"], ["Sticks out from the wall, so people walking by can see it.", "تبرز عن الجدار فيراها المارة."]],
        ["lightbox", ["Light box", "صندوق ضوئي"], ["One lit face with a print that can be changed.", "وجه مضيء واحد بطباعة يمكن تغييرها."]],
        ["totem", ["Direction sign tower", "برج إرشادي"], ["For compounds, clinics and buildings with many tenants.", "للمجمعات والعيادات والمباني متعددة المستأجرين."]],
        ["nameplate", ["Office name plate", "لوحة اسم مكتب"], ["Acrylic, steel or wood, for doors and desks.", "أكريليك أو ستيل أو خشب للأبواب والمكاتب."]],
      ],
      choose: [
        [["Letter height", "ارتفاع الحروف"], ["Allow about 1 cm of height for each 3 metres of distance. For 30 metres, letters of 10 cm or more.", "احسب نحو 1 سم ارتفاعاً لكل 3 أمتار مسافة. فلمسافة 30 متراً حروف 10 سم أو أكثر."]],
        [["Approval", "الموافقة"], ["Outdoor signs usually need a permit from the municipality, and Arabic on them. Ask before the sign is made.", "اللوحات الخارجية تحتاج عادة رخصة من البلدية ويجب أن تتضمن العربية. اسأل قبل تصنيع اللوحة."]],
        [["Power", "الكهرباء"], ["A lit sign needs a cable and a timer. Plan them before the ceiling is closed.", "اللوحة المضيئة تحتاج كابلاً ومؤقتاً. خطّط لهما قبل إغلاق السقف."]],
      ],
    }),
  p("/welding-fabrication-qatar", "/aluminium-glass-metal-works-qatar", ["Welding & Fabrication", "اللحام والتصنيع المعدني"], ["Welding and Steel Fabrication in Qatar", "لحام وتصنيع حديد في قطر"],
    ["Welding and fabrication in Doha: gates, stairs, frames, canopies, fences and brackets in mild steel, stainless and aluminium, from your sketch or photo.", "لحام وتصنيع في الدوحة: بوابات وسلالم وإطارات ومظلات وأسوار وحوامل من الحديد والستانلس والألمنيوم من رسمك أو صورتك."], {
      heading: ["Cut, welded, painted and fitted", "قص ولحام ودهان وتركيب"],
      intro: ["Send a sketch, a photo or the size of the opening. We measure, cut and weld the steel in the workshop, grind the joints smooth, paint or galvanise it, then fit it on site. Open one of these designs to change it first.", "أرسل رسماً أو صورة أو مقاس الفتحة. نأخذ المقاسات ونقص الحديد ونلحمه في الورشة ونجلخ اللحام وندهنه أو نجلفنه ثم نركبه في الموقع. افتح أحد هذه التصاميم وعدّله أولاً."],
      types: [
        ["swinggate", ["Gates", "البوابات"], ["Swing or sliding, with bars, sheet or laser-cut panels.", "مفصلية أو سحاب بقضبان أو ألواح أو قص ليزر."]],
        ["stairs", ["Stairs and platforms", "السلالم والمنصات"], ["Steel strings with metal, wood or marble steps.", "هيكل حديد بدرجات معدنية أو خشبية أو رخام."]],
        ["carport", ["Canopies and shade frames", "إطارات المظلات"], ["Posts, base plates and beams, ready for fabric or sheet.", "أعمدة وقواعد وجسور جاهزة للقماش أو الألواح."]],
        ["fence", ["Fences and handrails", "الأسوار والدرابزين"], ["Panels made in the workshop and joined on site.", "ألواح تُصنع في الورشة وتُجمع في الموقع."]],
        ["steeldoor", ["Doors and glass frames", "الأبواب وإطارات الزجاج"], ["Slim black steel frames for inside and outside.", "إطارات حديد سوداء رفيعة للداخل والخارج."]],
        ["tawlawork", ["Tables, stands and racks", "الطاولات والحوامل والرفوف"], ["For workshops, stores, water tanks and AC units.", "للورش والمخازن وخزانات المياه ووحدات التكييف."]],
      ],
      choose: [
        [["Which metal", "أي معدن"], ["Mild steel is strong and costs least, but needs paint. Stainless steel does not need paint and suits kitchens and the seaside. Aluminium is light and does not rust.", "الحديد قوي والأقل تكلفة لكنه يحتاج دهاناً. الستانلس لا يحتاج دهاناً ويناسب المطابخ والبحر. الألمنيوم خفيف ولا يصدأ."]],
        [["Which weld", "أي لحام"], ["MIG is quick and suits most frames. TIG gives a fine, clean line on stainless and aluminium. Stick welding is used on site and on thick steel.", "لحام MIG سريع ويناسب معظم الإطارات. لحام TIG يعطي خطاً نظيفاً للستانلس والألمنيوم. لحام الإلكترود يُستخدم في الموقع وللحديد السميك."]],
        [["Rust", "الصدأ"], ["Ask for galvanising or two coats of primer for anything outside. The weld must be cleaned before it is painted, or rust starts there first.", "اطلب الجلفنة أو طبقتين من البرايمر لكل ما هو خارجي. يجب تنظيف اللحام قبل الدهان وإلا بدأ الصدأ منه."]],
        [["When you need an engineer", "متى تحتاج إلى مهندس"], ["Roofs, mezzanines, high stairs and anything people stand under need a checked drawing and often a permit.", "الأسقف والميزانين والسلالم العالية وكل ما يقف الناس تحته يحتاج رسماً مدققاً وغالباً رخصة."]],
      ],
    }),
  p("/stainless-steel-fabrication-qatar", "/aluminium-glass-metal-works-qatar", ["Stainless Steel Works", "أعمال الستانلس ستيل"], ["Stainless Steel Fabrication in Qatar", "تصنيع ستانلس ستيل في قطر"],
    ["Stainless steel made to size in Doha: kitchen tables, sinks, hoods, shelves, railings, posts and letters in grade 304 or 316, brushed or mirror finish.", "ستانلس ستيل حسب المقاس في الدوحة: طاولات ومغاسل وشفاطات ورفوف ودرابزين وأعمدة وحروف بدرجة 304 أو 316 مطفي أو لامع."], {
      heading: ["Clean joints that stay clean", "وصلات نظيفة تبقى نظيفة"],
      intro: ["We make stainless steel for restaurants, clinics, shops and homes. Corners are welded and polished, so food and dust have nowhere to hide.", "نصنع الستانلس للمطاعم والعيادات والمحلات والمنازل. نلحم الزوايا ونصقلها فلا يبقى مكان للطعام أو الغبار."],
      types: [
        ["hood", ["Kitchen hoods", "شفاطات المطابخ"], ["Made to the length of your cooking line, with filters.", "بطول خط الطبخ لديك مع الفلاتر."]],
        ["outdoorkitchen", ["Tables, sinks and worktops", "طاولات ومغاسل وأسطح"], ["With a raised back, shelves below and level feet.", "بظهر مرفوع ورفوف سفلية وأرجل قابلة للضبط."]],
        ["glassrail", ["Glass railings", "درابزين زجاجي"], ["Posts, clamps and a round or square top rail.", "أعمدة ومثبتات ومقبض علوي دائري أو مربع."]],
        ["bakery", ["Counters and displays", "كاونترات وعروض"], ["For bakeries, juice bars and coffee shops.", "للمخابز ومحلات العصائر والمقاهي."]],
        ["channelletters", ["Letters and signs", "حروف ولوحات"], ["Cut and folded, with light behind if you want.", "قص وثني مع إضاءة خلفية إن رغبت."]],
        ["crowdline", ["Posts and barriers", "أعمدة وحواجز"], ["For entrances, parking and queues.", "للمداخل والمواقف وصفوف الانتظار."]],
      ],
      choose: [
        [["304 or 316", "304 أو 316"], ["304 is the usual grade for kitchens and indoor work. Close to the sea or a pool, choose 316, which resists salt better.", "304 هي الدرجة المعتادة للمطابخ والداخل. قرب البحر أو المسبح اختر 316 فهي أقوى ضد الملح."]],
        [["Finish", "التشطيب"], ["Brushed hides finger marks. Mirror looks fine on signs and posts but shows every touch.", "المطفي يخفي آثار الأصابع. اللامع جميل للوحات والأعمدة لكنه يظهر كل لمسة."]],
        [["Brown spots", "البقع البنية"], ["They usually come from steel dust or strong cleaner, not from the stainless itself. Wipe with mild soap and never use a steel brush.", "تأتي غالباً من غبار الحديد أو منظف قوي لا من الستانلس نفسه. امسح بصابون خفيف ولا تستخدم فرشاة حديد."]],
      ],
    }),
  p("/metal-doors-window-grills-qatar", "/aluminium-glass-metal-works-qatar", ["Metal Doors & Window Grills", "أبواب حديد وشبك نوافذ"], ["Metal Doors, Shutters and Window Grills in Qatar", "أبواب حديد ورولات وشبك نوافذ في قطر"],
    ["Steel doors, roller shutters, garage doors, window grills and laser-cut screens for villas, shops and stores in Doha, made to size and fitted.", "أبواب حديد ورولات وأبواب كراج وشبك نوافذ وسواتر قص ليزر للفلل والمحلات والمخازن في الدوحة، حسب المقاس مع التركيب."], {
      heading: ["Safe, and still good to look at", "أمان وشكل جميل"],
      intro: ["Security does not have to look like a cage. Choose a pattern that matches the house, and we make the door, the grill and the gate in the same style.", "الأمان لا يعني أن يبدو المكان قفصاً. اختر نقشاً يناسب المنزل ونصنع الباب والشبك والبوابة بالطراز نفسه."],
      types: [
        ["securitydoor", ["Steel security doors", "أبواب أمان حديد"], ["For back doors, stores, roofs and electric rooms.", "للأبواب الخلفية والمخازن والأسطح وغرف الكهرباء."]],
        ["shutter", ["Roller shutters", "رولات"], ["By hand or motor, for shops and warehouses.", "يدوية أو بمحرك للمحلات والمستودعات."]],
        ["garage", ["Garage doors", "أبواب الكراج"], ["Panels that slide up under the ceiling.", "ألواح ترتفع تحت السقف."]],
        ["mashrabiya", ["Laser-cut screens", "سواتر قص ليزر"], ["For privacy at windows, stairs and AC units.", "للخصوصية عند النوافذ والسلالم ووحدات التكييف."]],
        ["boundary", ["Wall-top grills", "شبك أعلى الأسوار"], ["Makes a boundary wall higher and lets the air through.", "يزيد ارتفاع السور ويسمح بمرور الهواء."]],
        ["slidinggate", ["Matching gates", "بوابات مطابقة"], ["In the same pattern as the grills.", "بالنقش نفسه للشبك."]],
      ],
      choose: [
        [["Keep a way out", "اترك مخرجاً"], ["Grills on bedrooms need at least one that opens from inside, so people can leave in a fire.", "يجب أن يُفتح شبك واحد على الأقل في غرف النوم من الداخل ليخرج الناس عند الحريق."]],
        [["Rented homes", "المنازل المستأجرة"], ["Ask the owner before you drill the wall. We can make grills that are fixed inside the frame.", "اسأل المالك قبل ثقب الجدار. يمكننا صنع شبك يُثبت داخل الإطار."]],
        [["Fire doors", "أبواب الحريق"], ["A door on a fire escape must be a tested one with its own certificate. A plain steel door is not the same thing.", "باب مخرج الحريق يجب أن يكون مختبراً وله شهادة. باب الحديد العادي ليس مثله."]],
      ],
    }),
  p("/welding-repair-qatar", "/aluminium-glass-metal-works-qatar", ["Welding Repairs On Site", "إصلاح اللحام في الموقع"], ["Welder at Your Place: Welding Repairs in Qatar", "لحام وإصلاح في موقعك في قطر"],
    ["Mobile welding repairs in Doha for gates, railings, stairs, shades, fences, tanks stands and machine parts. Send a photo and get a price first.", "إصلاح لحام متنقل في الدوحة للبوابات والدرابزين والسلالم والمظلات والأسوار وحوامل الخزانات وقطع الآلات. أرسل صورة واحصل على السعر أولاً."], {
      heading: ["Often a repair is enough", "الإصلاح يكفي غالباً"],
      intro: ["A hinge that came off or a rusty foot does not mean a new gate. Send a photo with something beside it for size. We tell you if it can be repaired, bring the machine and power if needed, and paint the joint after.", "مفصل انكسر أو قاعدة صدئة لا يعني بوابة جديدة. أرسل صورة وبجانبها شيء لمعرفة الحجم. نخبرك إن كان الإصلاح ممكناً ونحضر الماكينة والكهرباء إن لزم وندهن مكان اللحام."],
      types: [
        ["swinggate", ["Gates that drop or drag", "بوابات هابطة أو تحتك"], ["New hinges, wheels and stops.", "مفصلات وعجلات ومصدات جديدة."]],
        ["spiral", ["Loose stairs and rails", "سلالم ودرابزين مرتخية"], ["Posts welded again and steps made firm.", "إعادة لحام الأعمدة وتثبيت الدرجات."]],
        ["carportdouble", ["Shade posts", "أعمدة المظلات"], ["Rusty feet cut out and replaced.", "قص القواعد الصدئة واستبدالها."]],
        ["fence", ["Broken fence panels", "ألواح سور مكسورة"], ["Bars replaced to match the rest.", "استبدال القضبان بما يطابق الباقي."]],
        ["bench", ["Steel furniture", "أثاث حديد"], ["Chairs, benches, beds and trolleys.", "كراسٍ ومقاعد وأسرّة وعربات."]],
        ["tawlawork", ["Stands and brackets", "حوامل ومثبتات"], ["For tanks, AC units, screens and racks.", "للخزانات والمكيفات والشاشات والرفوف."]],
      ],
      choose: [
        [["Make the place safe", "أمّن المكان"], ["Welding throws hot sparks. Move cars, curtains, wood and gas bottles away, and keep children and pets inside.", "اللحام يطلق شرراً ساخناً. أبعد السيارات والستائر والخشب وأسطوانات الغاز وأبقِ الأطفال والحيوانات في الداخل."]],
        [["Malls and towers", "المجمعات والأبراج"], ["Most ask for a hot-work permit before any welding. Ask the management a day or two before.", "معظمها يطلب تصريح أعمال ساخنة قبل أي لحام. اسأل الإدارة قبل يوم أو يومين."]],
        [["When not to repair", "متى لا تصلح"], ["If the steel is thin all over, a new weld will not hold. We will say so instead of charging for a repair that fails.", "إذا كان الحديد رقيقاً كله فلن يثبت اللحام الجديد. سنخبرك بذلك بدل أن نحاسبك على إصلاح يفشل."]],
      ],
    }),
];
