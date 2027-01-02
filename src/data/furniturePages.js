// The made-to-measure table (tawla) page and the office furniture pages: English and Arabic
// words, and the 3D designs each one shows (keys of designList.js). FurniturePage.jsx draws them.
// The banner of each is public/photos/pages/<picture>.webp, made from our own 3D designs.

import { morePages } from "./morePages.js";

export const TAWLA = "/custom-tawla-tables-qatar";
const p = (to, label, title, description, rest) => ({ to, label, title, description, picture: to.slice(1).replace(/-qatar$/, ""), ...rest });

export const furniturePages = [
  p(TAWLA, ["Custom Tawla Tables", "طاولات حسب الطلب"], ["Custom Tawla in Qatar: Steel and Wood Tables", "تفصيل طاولات حديد وخشب في قطر"],
    ["Design your tawla in 3D: hadid (steel) or khashab (wood), any size, shape and leg. Dining, majlis, office and garden tables made to order in Doha.", "صمّم طاولتك بعرض ثلاثي الأبعاد: حديد أو خشب، بأي مقاس وشكل وأرجل. طاولات طعام ومجلس ومكتب وحديقة تُصنع حسب الطلب في الدوحة."], {
      heading: ["A table made for your place", "طاولة مصنوعة لمكانك"],
      intro: ["Every tawla is made to order from hadid (steel), khashab (wood) or both together. Choose the size, the top, the legs and the colour here, see it in 3D, and send it to us for a price.", "تُصنع كل طاولة حسب الطلب من الحديد أو الخشب أو الاثنين معاً. اختر المقاس والسطح والأرجل واللون هنا، وشاهدها بعرض ثلاثي الأبعاد، ثم أرسلها إلينا لمعرفة السعر."],
      types: [
        ["tawlasteel", ["Steel and wood", "حديد وخشب"], ["A powder-coated steel frame under a wooden top. The usual choice for dining, work and cafés.", "إطار حديد مدهون بالبودرة تحت سطح خشبي، وهو الخيار المعتاد للطعام والعمل والمقاهي."]],
        ["tawlalive", ["Natural solid wood", "خشب طبيعي"], ["A thick slab that keeps the edge of the tree, on strong steel legs.", "لوح سميك يحتفظ بحافة الشجرة الطبيعية على أرجل حديد قوية."]],
        ["tawlaround", ["Round, one post", "دائرية بعمود واحد"], ["No legs at the corners, so chairs fit all round it.", "بلا أرجل في الزوايا، فتتسع الكراسي حولها."]],
        ["tawlamarble", ["Marble and gold", "رخام وذهبي"], ["A stone top on a brushed gold frame, for a dining room or a majlis.", "سطح رخام على إطار ذهبي لغرفة الطعام أو المجلس."]],
        ["tawlaclassic", ["All wood", "خشب كامل"], ["Wooden legs, frame and top, in the colour of your doors or floor.", "أرجل وإطار وسطح من الخشب بلون أبوابك أو أرضيتك."]],
        ["tawlamajlis", ["Majlis table", "طاولة مجلس"], ["Low and square, with a shelf below for trays and dallah.", "منخفضة ومربعة مع رف سفلي للصواني والدلة."]],
        ["tawlagarden", ["Garden, with benches", "حديقة مع مقاعد"], ["Slats let the water run off. The steel is painted for outdoor use.", "شرائح تسمح بتصريف الماء، والحديد مدهون للاستخدام الخارجي."]],
        ["tawlawork", ["Steel workshop table", "طاولة ورشة حديد"], ["All steel, with a shelf and drawers, for workshops, stores and kitchens.", "حديد بالكامل مع رف وأدراج للورش والمخازن والمطابخ."]],
      ],
      choose: [
        [["Wood for the top", "خشب السطح"], ["Solid wood can be sanded and oiled again after years. MDF with veneer costs less and stays flat. Plywood is light and strong.", "الخشب الصلب يمكن صنفرته وتزييته مجدداً بعد سنوات. MDF مع قشرة خشبية أقل تكلفة ويبقى مستوياً. الأبلكاش خفيف وقوي."]],
        [["Steel for the frame", "حديد الإطار"], ["Square tube of 5 to 8 cm carries a long table without a middle leg. Powder coating keeps rust away; stainless steel suits kitchens and the seaside.", "الأنابيب المربعة من 5 إلى 8 سم تحمل طاولة طويلة بلا رجل في الوسط. الدهان بالبودرة يمنع الصدأ، والستانلس ستيل مناسب للمطابخ والأماكن القريبة من البحر."]],
        [["The right size", "المقاس المناسب"], ["Allow 60 cm of edge for each person and 90 cm behind the chairs. A dining table is about 75 cm high and a majlis table 35 to 45 cm.", "احسب 60 سم من الحافة لكل شخص و90 سم خلف الكراسي. ارتفاع طاولة الطعام نحو 75 سم وطاولة المجلس من 35 إلى 45 سم."]],
      ],
    }),
  p("/executive-desks-qatar", ["Executive Desks", "مكاتب المدراء"], ["Executive and Manager Desks in Qatar", "مكاتب المدراء والتنفيذيين في قطر"],
    ["Manager and executive desks in Doha: straight or L-shaped, with side units, drawers and cable outlets. Made to your size and wood colour.", "مكاتب مدراء في الدوحة: مستقيمة أو بشكل L مع وحدات جانبية وأدراج ومخارج كيبلات، بالمقاس ولون الخشب الذي تختاره."], {
      heading: ["A desk that fits the room and the work", "مكتب يناسب الغرفة والعمل"],
      intro: ["We make manager desks to the size of the room, with a side unit on the left or the right, drawers that lock and a place for every cable.", "نصنع مكاتب المدراء بمقاس الغرفة، مع وحدة جانبية يميناً أو يساراً وأدراج بقفل ومكان لكل كيبل."],
      types: [
        ["executivel", ["L-shaped desk", "مكتب بشكل L"], ["Room for screens and papers, with storage at the side.", "مساحة للشاشات والأوراق مع تخزين جانبي."]],
        ["manager", ["Straight manager's desk", "مكتب مدير مستقيم"], ["A wide top and a closed front, for smaller rooms.", "سطح عريض وواجهة مغلقة للغرف الأصغر."]],
        ["set-manager", ["The whole office", "المكتب كاملاً"], ["Desk, chair, cabinet and visitor seats in one style.", "مكتب وكرسي وخزانة ومقاعد للزوار بطراز واحد."]],
        ["standdesk", ["Sit and stand desk", "مكتب للجلوس والوقوف"], ["The height can change during the day.", "يمكن تغيير الارتفاع خلال اليوم."]],
        ["credenza", ["Cabinet behind the desk", "خزانة خلف المكتب"], ["Low storage in the same wood.", "تخزين منخفض بالخشب نفسه."]],
        ["execchair", ["Executive chair", "كرسي مدير"], ["High back with a head rest.", "ظهر عالٍ مع مسند للرأس."]],
      ],
      choose: [
        [["Size", "المقاس"], ["Most manager desks are 160 to 220 cm wide. Leave at least 1 metre behind the desk for the chair.", "عرض معظم مكاتب المدراء من 160 إلى 220 سم. اترك متراً على الأقل خلف المكتب للكرسي."]],
        [["Which side", "أي جهة"], ["Tell us where the door, the window and the power points are. We put the side unit where it does not block them.", "أخبرنا بمكان الباب والنافذة ومصادر الكهرباء، لنضع الوحدة الجانبية حيث لا تعيقها."]],
      ],
    }),
  p("/office-workstations-qatar", ["Workstations", "محطات العمل"], ["Office Workstations in Qatar", "محطات عمل مكتبية في قطر"],
    ["Workstations for 2, 4, 6 or more people in Doha, with screens between desks, drawers and cable trays. Plan your office floor in 3D free.", "محطات عمل لشخصين أو 4 أو 6 أو أكثر في الدوحة، مع قواطع وأدراج ومسارات كيبلات. خطط مكتبك بعرض ثلاثي الأبعاد مجاناً."], {
      heading: ["Desks for a team, in rows or groups", "مكاتب للفريق في صفوف أو مجموعات"],
      intro: ["Tell us how many people sit in the room. We plan the desks around doors, columns and power, then make and fit them.", "أخبرنا بعدد الموظفين في الغرفة. نخطط المكاتب حول الأبواب والأعمدة والكهرباء ثم نصنعها ونركبها."],
      types: [
        ["sixstation", ["Six people", "ستة أشخاص"], ["Two rows face to face, with one cable line in the middle.", "صفان متقابلان مع مسار كيبلات واحد في الوسط."]],
        ["workstation", ["Four people", "أربعة أشخاص"], ["A group of four with screens between the desks.", "مجموعة من أربعة مع قواطع بين المكاتب."]],
        ["cubicle", ["Two-person cubicle", "محطة لشخصين"], ["Higher panels for calls and quiet work.", "ألواح أعلى للمكالمات والعمل الهادئ."]],
        ["set-office", ["Open office", "مكتب مفتوح"], ["Several groups with storage and a meeting place.", "عدة مجموعات مع تخزين ومكان للاجتماع."]],
        ["pedestal", ["Mobile drawers", "أدراج متحركة"], ["A drawer unit on wheels for each desk.", "وحدة أدراج على عجلات لكل مكتب."]],
        ["staffchair", ["Staff chair", "كرسي موظف"], ["Turns, rolls and changes height.", "يدور ويتحرك ويتغير ارتفاعه."]],
      ],
      choose: [
        [["Space for each person", "مساحة كل شخص"], ["120 × 60 cm is enough for a laptop. 140 × 70 cm suits two screens. Keep walkways 100 cm or wider.", "120 × 60 سم تكفي لحاسوب محمول، و140 × 70 سم تناسب شاشتين. اجعل الممرات 100 سم أو أكثر."]],
        [["Panels", "القواطع"], ["Fabric panels take down noise. Glass keeps the room bright. Low ones are best for teams that talk.", "قواطع القماش تخفف الضجيج، والزجاج يبقي الغرفة مضيئة، والمنخفضة أفضل للفرق التي تتحدث كثيراً."]],
      ],
    }),
  p("/reception-desks-qatar", ["Reception Desks", "مكاتب الاستقبال"], ["Reception Desks and Counters in Qatar", "مكاتب وكاونترات استقبال في قطر"],
    ["Reception desks made to measure in Doha for offices, clinics, salons and hotels: straight, L-shaped or curved, with your logo and hidden lights.", "مكاتب استقبال حسب المقاس في الدوحة للمكاتب والعيادات والصالونات والفنادق: مستقيمة أو L أو منحنية مع شعارك وإضاءة مخفية."], {
      heading: ["The first thing your visitors see", "أول ما يراه زوارك"],
      intro: ["We make reception desks and counters in wood, marble look, glass and steel, with your sign on the front and drawers and cables hidden behind.", "نصنع مكاتب وكاونترات الاستقبال من الخشب وشكل الرخام والزجاج والحديد، مع شعارك في الواجهة وأدراج وكيبلات مخفية في الخلف."],
      types: [
        ["receptioncurve", ["Curved desk", "مكتب منحنٍ"], ["For wide lobbies, clinics and hotels.", "للردهات الواسعة والعيادات والفنادق."]],
        ["reception", ["Straight desk", "مكتب مستقيم"], ["A high front for visitors and a low desk for staff.", "واجهة عالية للزوار ومكتب منخفض للموظف."]],
        ["receptionsmall", ["Small, with logo", "صغير مع شعار"], ["One person, for offices, salons and typing centres.", "لشخص واحد، للمكاتب والصالونات ومراكز الطباعة."]],
        ["set-reception", ["Desk and waiting area", "استقبال ومنطقة انتظار"], ["Desk, wall sign and seats together.", "مكتب ولوحة جدارية ومقاعد معاً."]],
        ["counterstool", ["High counter chair", "كرسي كاونتر مرتفع"], ["With a foot ring, for high counters.", "مع حلقة للقدم للكاونترات المرتفعة."]],
        ["waiting", ["Waiting seats", "مقاعد انتظار"], ["Joined seats that are easy to clean.", "مقاعد متصلة سهلة التنظيف."]],
      ],
      choose: [
        [["Height", "الارتفاع"], ["The visitor side is usually 105 to 110 cm high and the staff side 75 cm. Keep a lower part for wheelchair users.", "ارتفاع جهة الزوار عادة من 105 إلى 110 سم وجهة الموظف 75 سم. اترك جزءاً منخفضاً لمستخدمي الكراسي المتحركة."]],
        [["Your sign", "شعارك"], ["Send your logo. We can cut it in acrylic or steel, with light behind it, in the same order.", "أرسل شعارك. يمكننا قصه من الأكريليك أو الستيل مع إضاءة خلفية ضمن الطلب نفسه."]],
      ],
    }),
  p("/meeting-tables-qatar", ["Meeting Tables", "طاولات الاجتماعات"], ["Meeting and Conference Tables in Qatar", "طاولات اجتماعات ومؤتمرات في قطر"],
    ["Meeting tables in Doha for 4 to 20 people: round, long or boat-shaped, with power boxes in the top and matching chairs. Made to your room size.", "طاولات اجتماعات في الدوحة من 4 إلى 20 شخصاً: دائرية أو طويلة، مع علب كهرباء في السطح وكراسي متناسقة، بمقاس غرفتك."], {
      heading: ["From a small team to a full board", "من فريق صغير إلى مجلس إدارة"],
      intro: ["Give us the size of the room and the number of people. We suggest the shape, make the table and bring the chairs with it.", "أعطنا مقاس الغرفة وعدد الأشخاص، ونقترح الشكل ونصنع الطاولة ونوفر الكراسي معها."],
      types: [
        ["boardroom", ["Boardroom, ten chairs", "مجلس إدارة بعشرة كراسي"], ["A long table with room for papers and screens.", "طاولة طويلة تتسع للأوراق والشاشات."]],
        ["meeting", ["Meeting table", "طاولة اجتماعات"], ["For six to eight people.", "لستة إلى ثمانية أشخاص."]],
        ["roundmeeting", ["Round, four chairs", "دائرية بأربعة كراسي"], ["For manager rooms and quick talks.", "لغرف المدراء والاجتماعات السريعة."]],
        ["officepod", ["Meeting pod", "كابينة اجتماعات"], ["A quiet room inside an open office.", "غرفة هادئة داخل مكتب مفتوح."]],
        ["whiteboard", ["Board on a stand", "سبورة على حامل"], ["Moves to where the team is.", "تنتقل إلى مكان الفريق."]],
        ["visitorchair", ["Meeting chair", "كرسي اجتماعات"], ["With arms, on a steel frame.", "بذراعين على إطار حديد."]],
      ],
      choose: [
        [["Table for the room", "الطاولة والغرفة"], ["Take 2 metres off the length and the width of the room: what is left is the largest table that still lets people pass.", "اطرح مترين من طول الغرفة وعرضها: الباقي هو أكبر طاولة تسمح بالمرور حولها."]],
        [["Power in the table", "الكهرباء في الطاولة"], ["A box in the top with sockets, USB and HDMI keeps cables off the floor. Tell us before we cut the top.", "علبة في السطح بمقابس وUSB وHDMI تبعد الكيبلات عن الأرض. أخبرنا قبل قص السطح."]],
      ],
    }),
  p("/office-storage-cabinets-qatar", ["Office Storage", "خزائن وتخزين المكاتب"], ["Office Cabinets, Filing and Lockers in Qatar", "خزائن مكاتب وملفات ولوكرات في قطر"],
    ["Filing cabinets, bookshelves, staff lockers and drawer units in Doha, in wood or steel, with locks. Made to fit your wall and your files.", "خزائن ملفات ومكتبات ولوكرات موظفين ووحدات أدراج في الدوحة من الخشب أو الحديد مع أقفال، بمقاس الجدار والملفات."], {
      heading: ["A place for every file", "مكان لكل ملف"],
      intro: ["We measure the wall and count the files, then make cabinets that use the full height, with doors and locks where you need them.", "نقيس الجدار ونحسب الملفات ثم نصنع خزائن تستغل الارتفاع كاملاً، مع أبواب وأقفال حيث تحتاجها."],
      types: [
        ["filing", ["Filing cabinet", "خزانة ملفات"], ["Drawers for hanging files, with a lock.", "أدراج للملفات المعلقة مع قفل."]],
        ["filerack", ["Open file shelves", "رفوف ملفات مفتوحة"], ["Box files within reach, on a steel frame.", "ملفات صندوقية في متناول اليد على إطار حديد."]],
        ["lockers", ["Staff lockers", "خزائن موظفين"], ["One door for each person.", "باب لكل موظف."]],
        ["credenza", ["Low cabinet", "خزانة منخفضة"], ["Sliding or hinged doors, and a place for the printer on top.", "أبواب منزلقة أو مفصلية ومكان للطابعة فوقها."]],
        ["bookwall", ["Library wall", "مكتبة جدارية"], ["From floor to ceiling, with a ladder.", "من الأرض إلى السقف مع سلم."]],
        ["safe", ["Steel safe", "خزنة حديد"], ["For cash, cheques and contracts.", "للنقود والشيكات والعقود."]],
      ],
      choose: [
        [["Depth", "العمق"], ["Box files need shelves 35 cm deep and 33 cm apart. Hanging files need drawers 45 to 60 cm deep.", "الملفات الصندوقية تحتاج رفوفاً بعمق 35 سم ومسافة 33 سم بينها، والملفات المعلقة تحتاج أدراجاً بعمق 45 إلى 60 سم."]],
        [["Wood or steel", "خشب أو حديد"], ["Wood matches the desks. Steel takes more weight and suits stores and busy rooms.", "الخشب يتناسق مع المكاتب، والحديد يتحمل وزناً أكبر ويناسب المخازن والغرف المزدحمة."]],
      ],
    }),
  p("/office-sofas-waiting-seats-qatar", ["Office Sofas & Waiting Seats", "كنب المكاتب ومقاعد الانتظار"], ["Office Sofas and Waiting Seats in Qatar", "كنب مكاتب ومقاعد انتظار في قطر"],
    ["Sofas for manager rooms and lobbies, waiting seats for clinics and offices, and visitor chairs in Doha. Choose the leather or fabric and the colour.", "كنب لغرف المدراء والردهات ومقاعد انتظار للعيادات والمكاتب وكراسي زوار في الدوحة، مع اختيار الجلد أو القماش واللون."], {
      heading: ["Seats for the people who visit you", "مقاعد لمن يزورك"],
      intro: ["We make office sofas to the length of your wall and supply joined seats for waiting rooms.", "نصنع كنب المكاتب بطول جدارك ونوفر مقاعد متصلة لغرف الانتظار."],
      types: [
        ["visitorsofa", ["Visitor sofa set", "طقم كنب للزوار"], ["A sofa, two armchairs and a table.", "كنبة ومقعدان وطاولة."]],
        ["waiting", ["Joined waiting seats", "مقاعد انتظار متصلة"], ["Rows of three or more on a steel beam.", "صفوف من ثلاثة أو أكثر على قاعدة حديد."]],
        ["chesterfield", ["Classic sofa", "كنبة كلاسيكية"], ["Buttoned leather for a manager's room.", "جلد مضغوط بالأزرار لغرفة المدير."]],
        ["visitorchair", ["Visitor chair", "كرسي زوار"], ["In front of the desk or along the wall.", "أمام المكتب أو بجانب الجدار."]],
        ["tawlamajlis", ["Low table", "طاولة منخفضة"], ["Made to the length of the sofa.", "تُصنع حسب طول الكنبة."]],
        ["set-reception", ["The whole lobby", "الردهة كاملة"], ["Seats and reception desk in one style.", "مقاعد ومكتب استقبال بطراز واحد."]],
      ],
      choose: [
        [["Leather or fabric", "جلد أو قماش"], ["Artificial leather is wiped clean, which suits clinics and shops. Fabric is softer and quieter.", "الجلد الصناعي يُمسح بسهولة ويناسب العيادات والمحلات، والقماش أنعم وأهدأ."]],
        [["How many seats", "عدد المقاعد"], ["Allow 60 cm for each person and 120 cm between facing rows.", "احسب 60 سم لكل شخص و120 سم بين الصفوف المتقابلة."]],
      ],
    }),
  p("/training-school-furniture-qatar", ["Training & School Furniture", "أثاث التدريب والمدارس"], ["Training Room and School Furniture in Qatar", "أثاث غرف التدريب والمدارس في قطر"],
    ["Training tables, chairs with writing boards, school desks, boards and podiums in Doha. Plan the classroom in 3D and see how many seats fit.", "طاولات تدريب وكراسي مع لوح كتابة ومكاتب مدرسية وسبورات ومنابر في الدوحة. خطط الفصل بعرض ثلاثي الأبعاد واعرف عدد المقاعد."], {
      heading: ["Rooms where people learn", "غرف يتعلم فيها الناس"],
      intro: ["Furniture for training centres, schools, nurseries and company training rooms, in the number and the size you need.", "أثاث لمراكز التدريب والمدارس والحضانات وغرف تدريب الشركات بالعدد والمقاس المطلوبين."],
      types: [
        ["trainingtable", ["Training tables", "طاولات تدريب"], ["Light tables in rows, with chairs.", "طاولات خفيفة في صفوف مع كراسي."]],
        ["trainingchair", ["Chair with writing board", "كرسي مع لوح كتابة"], ["Saves the space of a table.", "يوفر مساحة الطاولة."]],
        ["schooldesk", ["School desk and chair", "مكتب مدرسي وكرسي"], ["In sizes for each age.", "بمقاسات تناسب كل عمر."]],
        ["classroom", ["Whole classroom", "فصل كامل"], ["Board, teacher's desk and rows of desks.", "سبورة ومكتب معلم وصفوف مكاتب."]],
        ["whiteboard", ["Board on a stand", "سبورة على حامل"], ["On wheels, to write on both sides.", "على عجلات للكتابة على الوجهين."]],
        ["podium", ["Speaker's podium", "منبر خطابة"], ["With your logo on the front.", "مع شعارك في الواجهة."]],
      ],
      choose: [
        [["Seats in a room", "المقاعد في الغرفة"], ["Rows of tables need about 1.5 m² a person, chairs with writing boards about 1 m².", "صفوف الطاولات تحتاج نحو 1.5 م² لكل شخص، والكراسي مع لوح الكتابة نحو 1 م²."]],
        [["Rooms that change", "غرف متعددة الاستخدام"], ["Choose folding or wheeled tables when the same room is used for meetings.", "اختر طاولات قابلة للطي أو بعجلات إذا كانت الغرفة تستخدم للاجتماعات أيضاً."]],
      ],
    }),
  p("/office-pods-partitions-qatar", ["Office Pods & Partitions", "كبائن وقواطع المكاتب"], ["Office Pods, Booths and Partitions in Qatar", "كبائن وقواطع مكاتب في قطر"],
    ["Quiet phone booths, meeting pods, glass partitions and desk screens in Doha. Divide an open office without building walls.", "كبائن هاتف هادئة وكبائن اجتماعات وقواطع زجاجية وفواصل مكاتب في الدوحة. قسّم المكتب المفتوح دون بناء جدران."], {
      heading: ["Quiet places in an open office", "أماكن هادئة في مكتب مفتوح"],
      intro: ["We make and fit booths, pods and partitions that can be taken down and moved when the office changes.", "نصنع ونركب كبائن وقواطع يمكن فكها ونقلها عند تغيير المكتب."],
      types: [
        ["phonebooth", ["Phone booth", "كابينة هاتف"], ["One person, for calls and online meetings.", "لشخص واحد للمكالمات والاجتماعات عبر الإنترنت."]],
        ["officepod", ["Pod for four", "كابينة لأربعة"], ["Seats, table and light in one closed unit.", "مقاعد وطاولة وإضاءة في وحدة مغلقة."]],
        ["partition", ["Glass partition", "قاطع زجاجي"], ["Clear or frosted, with a door.", "شفاف أو مصنفر مع باب."]],
        ["cubicle", ["Desk panels", "قواطع المكاتب"], ["Around one or two desks.", "حول مكتب أو مكتبين."]],
        ["divider", ["Room divider", "فاصل غرف"], ["Wooden slats that let light through.", "شرائح خشبية تسمح بمرور الضوء."]],
        ["meshchair", ["Chair for long hours", "كرسي لساعات طويلة"], ["Mesh back with a head rest.", "ظهر شبكي مع مسند للرأس."]],
      ],
      choose: [
        [["Air and light", "الهواء والإضاءة"], ["A closed booth needs a fan and its own lamp. Tell us where the nearest power point is.", "الكابينة المغلقة تحتاج مروحة وإضاءة خاصة. أخبرنا بأقرب مصدر كهرباء."]],
        [["Ask the building first", "اسأل إدارة المبنى أولاً"], ["Full-height partitions can affect sprinklers and air conditioning. Check with the building before you order.", "القواطع حتى السقف قد تؤثر على مرشات الحريق والتكييف. راجع إدارة المبنى قبل الطلب."]],
      ],
    }),
  ...morePages,
];
const byPath = new Map(furniturePages.map((f) => [f.to, f]));
export const getFurniturePage = (path) => byPath.get(path) || null;
export const officePages = furniturePages.filter((f) => f.to !== TAWLA && !f.inMenu);
