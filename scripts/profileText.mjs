// English points for the PDF company profiles, matching the Arabic lists in
// src/i18n/servicesAr.js. Key: the service's address without "-qatar".
const lines = `
construction-work|New buildings and annexes|Concrete and block work|Tile and marble work|Ceilings and partitions|Interior and exterior finishing
villa-renovation|Kitchen and bathroom renewal|New exterior facades|Flooring and painting|Electrical, plumbing and AC upgrades|Gypsum ceilings and lighting
office-renovation|New workspace layouts|Glass and gypsum partitions|Ceilings and lighting|Flooring and carpet|Reception desks and meeting rooms
tile-marble-works|Ceramic and porcelain floors|Wall cladding|Marble and granite|Stairs and thresholds|Tile repair and regrouting
waterproofing|Roofs and terraces|Bathrooms and wet areas|Basements|Water tanks|Leak finding and repair
building-maintenance|Regular maintenance visits|Plumbing and electrical repairs|AC maintenance|Painting and patching|Carpentry and doors
painting-services|Interior painting|Weatherproof exterior painting|Decorative finishes|Water-resistant coatings|Crack repair and wall preparation
plumbing-services|Water pipes|Drainage and blockages|Sanitary ware|Water heaters and pumps|Leak repair
electrical-services|Wiring|Distribution boards and breakers|Light fittings|Switches and sockets|Fault finding and repair
handyman-services|General repairs|Furniture and shelf assembly|TV and picture hanging|Doors and locks|Small plumbing and electrical jobs
ac-maintenance|Filter and coil cleaning|Gas check and refill|Duct cleaning|Faults and water leaks|Regular service contracts
hvac-services|System design and installation|Ductwork|Ventilation and extraction|Central and split systems|Maintenance and repair
aluminium-doors|Sliding doors|Hinged doors|Folding doors|Villa entrance doors|Single or double glazing
aluminium-windows|Sliding windows|Casement windows|Insulating double glazing|Insect screens|Custom sizes and colours
glass-partitions|Office partitions|Framed or frameless|Safety tempered glass|Frosted or printed glass|Built-in glass doors
glass-doors|Sliding glass doors|Hinged doors|Frameless doors|Shop fronts|Hinge and motor maintenance
shower-glass|Frameless enclosures|Semi-framed enclosures|Sliding shower doors|Safety tempered glass|New seals and fittings
mirror-installation|Bathroom mirrors|Full-wall mirrors|Gym mirrors|Lit mirrors|Bevelled edges and custom cuts
steel-gates|Manual gates|Hinged and sliding gates|Decorative designs|Rust-resistant paint|Motor can be added
sliding-gates|Manual gates|Motor and remote control|Cantilever gates without a floor track|Custom sizes|Track and wheel maintenance
automatic-gates|Motors for sliding and hinged gates|Parking barriers|Access control|Remotes and safety sensors|Maintenance and repair
stair-railings|Stainless steel|Glass|Wood|Aluminium|Measured and made for your stairs
balustrades|Glass|Stainless steel|Aluminium|Pool fences|Fixed to safety requirements
pergola-works|Wooden pergolas|Aluminium pergolas|Motorised louvre pergolas|Garden and pool pergolas|Lighting and outdoor curtains
car-parking-shades|Metal shades|Tensioned fabric shades|Aluminium shades|Single and multi-car|Fabric replacement and maintenance
tent-making-installation|Majlis tents|Event tents|Warehouse tents|Steel and aluminium frames|Fabric repair and replacement
majlis-tents|Air conditioning|Lighting and chandeliers|Carpets and floors|Custom Arabic seating|Complete interior design
event-tents|Wedding tents|Corporate event tents|Stage and lighting|Temporary cooling|Hospitality areas
warehouse-tents|Industrial storage tents|Workshop tents|Logistics shelters|Temporary or permanent|Truck doors and entrances
parking-shades|Fabric shades|Metal shades|Aluminium shades|Multi-car parking|Maintenance and replacement
pergola-installation|Wooden pergolas|Aluminium pergolas|Louvred pergolas|Fixings and footings|Lighting and fans
outdoor-seating|Garden furniture|Terrace seating|Outdoor Arabic seating|Water-resistant fabrics|Custom sizes
spc-flooring|Waterproof SPC planks|Wood and stone colours|Laid over existing tiles where possible|Skirting and trims|Floor levelling first
vinyl-flooring|Luxury vinyl tiles|Vinyl planks|Vinyl rolls|Waterproof vinyl|Floors for clinics and offices
parquet-flooring|Solid wood|Engineered wood|Herringbone patterns|Sanding and polishing|Wooden skirting
carpet-installation|Wall-to-wall rolls|Carpet tiles|Luxury carpets|Majlis carpets|Cutting and edge finishing
wallpaper-installation|Luxury wallpaper|Textured wallpaper|Custom printed murals|Wall preparation|Old wallpaper removal
gypsum-ceiling|Suspended ceilings|Decorative ceilings|Cove lighting|Cornices|Repair and painting
gypsum-partition|Lightweight partitions|Fire-rated partitions|Sound insulation|Openings for doors and power|Jointing and painting
false-ceiling|Suspended ceilings|Grid ceilings|Decorative ceilings|Access panels|Lighting and AC coordination
wall-panels|3D panels|Wood panels|PVC panels|Marble alternative|TV walls with lighting
stairs-service|Wooden stairs|Steel stairs with wooden treads|Floating and spiral stairs|Marble and wood cladding|Glass and steel railings
lighting-work|Chandeliers and pendants|Spotlights and track lights|LED profiles and cove lighting|Garden and facade lighting|Smart switches and dimmers
blackout-curtains|Light-blocking fabrics|Heat-insulating lining|Many colours|Manual or motorised tracks|Measuring and fitting
bedroom-curtains|Blackout curtains|Sheer curtains|Double layers|Luxury fabrics|Matched to your bedding
living-room-curtains|Classic and modern styles|Sheer curtains|Blackout curtains|Tall window solutions|Motorised tracks
office-curtains|Roller blinds|Vertical blinds|Sunscreen fabrics|Logo printing|Company quantities
hotel-curtains|Flame-retardant fabrics|Blackout curtains|Hall and lobby curtains|Made in quantity|Scheduled installation
wave-curtains|Even, regular folds|Ceiling tracks|Motorised operation|Sheer or blackout|Custom sizes
roller-blinds|Blackout rollers|Sunscreen rollers|Double rollers|Motorised operation|Custom sizes
vertical-blinds|Fabric slats|PVC slats|Blackout slats|Easy light control|Slat replacement
venetian-blinds|Aluminium slats|Wooden slats|Wood-look slats|Custom sizes|Mechanism repair
home-furniture|Living rooms|Bedrooms|Dining tables|Majlis seating|Made to order
sofa-sets|Corner sofas|Modern and classic sofas|Majlis seating|Leather sofas|Re-upholstery
custom-beds|Wooden beds|Upholstered beds|King, queen and single|Children's and bunk beds|Storage under the bed
wardrobes-cabinets|Built-in wardrobes|Sliding or hinged doors|Walk-in closets|Kitchen cabinets|TV units
office-furniture|Executive desks|Workstations|Meeting tables|Reception desks|Filing cabinets
office-tables|Meeting tables|Executive desks|Reception desks|Workstations|Cable management
office-chairs|Executive chairs|Ergonomic chairs|Meeting chairs|Visitor chairs|Company quantities
housekeeping-services|Daily cleaning|Room tidying|Laundry and ironing|Kitchens and bathrooms|Flexible schedules
hospitality-cleaning|Housekeeping|Office cleaning|Deep cleaning|Villa cleaning|AC cleaning
office-cleaning|Daily cleaning|Carpet cleaning|Window cleaning|Surface disinfection|Visits after working hours
deep-cleaning|Before moving in or out|After construction work|Kitchens and grease|Bathrooms and limescale|Carpets and upholstery
villa-cleaning|Rooms and majlis|Facades and windows|Yards and entrances|Water tanks|One visit or a regular contract
general-work-team|Moving offices and shops|Loading and unloading|Site clearing|Warehouse jobs|Event setup
skilled-work-team|Masonry|Tiling|Welding|Gypsum work|Renovation projects
carpenters|Shuttering carpentry|Furniture making|Doors and cabinets|Finishing work|Repair and fitting
electricians|Wiring|Distribution boards|Lighting|Maintenance|Fault finding
plumbers|Pipework|Drainage|Bathroom fitting|Water heaters|Leak repair
painters|Interior painting|Exterior painting|Decorative painting|Industrial coating|Surface preparation
exhibition-booth-design|3D design|Custom booths|Reusable booths|Printed backdrops|Installation and dismantling
exhibition-stall-fabrication|Wooden stalls|Aluminium structures|Display units|Lighting and printing|Transport and installation
kiosk-fabrication|Retail kiosks|Food and coffee kiosks|Information kiosks|Display units|Designed to your brand
wedding-decoration|Kosha and stage|Flower arrangements|Lighting|Tents|Seating and tables
stage-setup|Stage building|Backdrops|Lighting|Sound|Installation and dismantling
website-development|Company websites|Online shops|Designs that fit every phone|Content you can edit yourself|Maintenance and support
digital-marketing|Social media management|Content writing|Google Ads|Email marketing|Monthly reports
seo-services|Keyword research|Page optimisation|Technical SEO|Local SEO and Google Maps|Link building
online-ads-services|Google Ads|Facebook and Instagram Ads|LinkedIn Ads|Ad design|Tracking of results
mobile-accessories-shop|Smartphones|Tablets|Chargers and cables|Cases and screen protectors|Earphones and power banks
computer-accessories-shop|Laptops|Desktop computers|Printers and monitors|Keyboards and mice|Storage drives
mobile-computer-repair|Screen replacement|Battery replacement|Laptop repair|Systems and software|Data recovery where possible
typing-center|Arabic and English typing|Form filling|Letters and contracts|CVs|Copying and scanning
printing-services|Banners and signs|Bill books|Business cards|Printed T-shirts|Mugs and gifts
photo-studio|Passport and ID photos|Professional portraits|Product photography|Printing and enlarging|Frames
perfume-attar|Perfumes for men and women|Oud oil|Incense|Oil perfumes|Gift boxes
watches|Classic watches|Sports watches|Smart watches|Battery replacement|Straps and size adjustment
wallets-leather|Wallets for men and women|Card holders|Belts|Small bags|Gift sets
sunglasses|Classic sunglasses|Sports sunglasses|Children's sunglasses|UV protection lenses|Cases and accessories`;

export const points = Object.fromEntries(
  lines.trim().split("\n").map((line) => {
    const [key, ...list] = line.split("|");
    return [`/${key}-qatar`, list];
  })
);

// One sentence about each division or service that is introduced in a profile.
const sentences = `
construction-maintenance|Building, renovation and maintenance in Qatar, from new buildings and villa renewals to office fit-outs, plumbing, electrical work and AC.
aluminium-glass-metal-works|Aluminium, glass and metal work, made and fitted for homes, offices and shops.
tents-outdoor-works|Tents, shades, pergolas and outdoor seating designed for Qatar's weather.
flooring-interior|Complete floors and interior finishing: SPC, vinyl, parquet, carpet, wallpaper and gypsum.
curtains-blinds|Curtains and blinds made to measure for homes, offices and hotels, with measuring and fitting.
furniture|Home and office furniture made to order: sofas, beds, wardrobes and desks.
housekeeping-services|Daily, weekly or monthly housekeeping for villas, apartments and offices.
hospitality-cleaning|One team for cleaning and hospitality, with a written price for the job.
group-work|Tell us the job and our team finishes it for a written price.
office-cleaning|Clean offices every day without interrupting your work.
deep-cleaning|Thorough cleaning that reaches the places everyday cleaning does not.
villa-cleaning|Villas cleaned inside and out by a full team.
general-work-team|Moving, loading, clearing and setting up, as one job for a written price.
skilled-work-team|Several trades in one project, with one team leader.
carpenters|Experienced carpenters for sites, workshops and finishing.
electricians|Electricians for installation, maintenance and fault finding.
plumbers|Plumbers for new projects and maintenance.
painters|Painters for homes, commercial buildings and industry.
exhibition-booth-design|Exhibition booths designed and installed to make your brand stand out.
exhibition-stall-fabrication|Stalls built in the workshop and installed on site on time.
kiosk-fabrication|Kiosks for malls and events, ready to open.
wedding-decoration|Elegant wedding decoration in halls, tents and homes.
stage-setup|Stages for conferences, parties and events, with the technical equipment.
website-development|Fast, easy websites in Arabic and English that work well on a phone.
digital-marketing|Digital marketing that helps customers in Qatar find you.
seo-services|Better visibility for your website in Google results in Qatar.
online-ads-services|Paid ads aimed at the right customers and managed within your budget.
mobile-accessories-shop|Smartphones, tablets and all the accessories they need.
computer-accessories-shop|Computers and accessories for home, school and office, with help choosing.
mobile-computer-repair|We check your device and explain the fault and the cost before any repair.
typing-center|Help with typing documents and preparing applications accurately.
printing-services|Print for companies and promotional gifts, with help on the design.
photo-studio|Official, personal and product photos in high quality.
perfume-attar|Perfume, oud and oud oil for every taste.
watches|Watches for men and women, and simple watch services.
wallets-leather|Practical wallets and leather goods that last.
sunglasses|Sunglasses that protect your eyes from Qatar's sun.`;

export const intros = Object.fromEntries(
  sentences.trim().split("\n").map((line) => {
    const [key, text] = line.split("|");
    return [`/${key}-qatar`, text];
  })
);
