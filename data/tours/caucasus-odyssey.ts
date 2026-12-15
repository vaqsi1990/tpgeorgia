import type { TourContent } from "@/data/tour-content";
import type { AppLocale } from "@/i18n/routing";
import type { StoredTourInput } from "@/lib/admin-types";
import { caucasusOdysseyRu, caucasusOdysseyZh } from "./caucasus-odyssey-i18n";

export const CAUCASUS_ODYSSEY_ID = "caucasus-odyssey-12day";

function buildCaucasusOdysseyEn(): TourContent {
  return {
    title: "A Caucasus Odyssey: Azerbaijan, Georgia and Armenia",
    routeLabel: "Azerbaijan · Georgia · Armenia · 12 days / 11 nights",
    subtitle:
      "From Baku through Tbilisi to Yerevan, the languages, landscapes, architecture and flavours of the South Caucasus change along the way. Over twelve days, we’ll walk through the historic streets of three capitals, visit palaces and monasteries, and spend time with the artisans, winemakers and families who keep local traditions alive.\n\nIn Azerbaijan, we’ll explore the Palace of the Shirvanshahs and watch a Sheki artisan make the colourful shebeke stained glass that decorates the Palace of the Sheki Khans. In Georgia, we’ll walk through the rock-cut corridors of Vardzia and discover how wine is made in clay vessels called qvevri at a family winery in Kakheti. In Armenia, after visiting Haghpat and Sanahin monasteries, we’ll join a local family to make traditional dolma wrapped in grape leaves.",
    outline: [
      "Baku: Icherisheher Old City, Palace of the Shirvanshahs, Gobustan & mud volcanoes",
      "Shamakhi & Sheki: Juma Mosque, shebeke stained-glass workshop & Palace of the Sheki Khans",
      "Kakheti & Old Tbilisi: Sighnaghi, family qvevri winery lunch & Abanotubani",
      "Georgian Military Highway & Kazbegi: Ananuri Fortress, Jvari Pass & Gergeti 4×4",
      "Vardzia cave monastery, Meskhetian cooking with Natia & Bolnisi German quarter",
      "Armenia: Dream Park (Lori), UNESCO Haghpat & Sanahin, Haghartsin, Lake Sevan & Yerevan",
    ],
    highlights: [
      "Icherisheher Old City, Maiden Tower, Palace of the Shirvanshahs & Heydar Aliyev Center",
      "Gobustan ancient rock carvings & mud volcanoes",
      "Palace of the Sheki Khans & traditional shebeke stained-glass demonstration",
      "Sighnaghi, Alazani Valley & qvevri wine tasting at a family winery",
      "Old Tbilisi, Abanotubani sulphur baths, Georgian Military Highway & Gergeti Trinity Church",
      "Rock-cut Vardzia complex & hands-on Meskhetian cooking with Natia at Meskhuri Oda",
      "UNESCO-listed Haghpat & Sanahin monasteries and home cooking (dolma, gata or lavash) with a local family",
      "Haghartsin Monastery, Lake Sevan & guided sightseeing in Yerevan",
    ],
    includes: [
      "11 nights of accommodation across Azerbaijan, Georgia and Armenia, as detailed in the day-by-day itinerary",
      "Airport transfers from Heydar Aliyev International Airport in Baku on Day 1 (and if you book pre-tour accommodation through us) and to Zvartnots International Airport in Yerevan on Day 12",
      "Transport throughout the tour for scheduled sightseeing, travel between destinations and transfers to and from the border crossings, including a 4×4 transfer to Gergeti Trinity Church in Kazbegi, Georgia",
      "English- or Russian-speaking guides in all three countries, as outlined in the itinerary",
      "Meals listed in the itinerary (breakfast, lunch and dinner as specified)",
      "Entrance fees and local experiences where marked as included in the itinerary",
      "Hands-on workshops and culinary masterclasses included in the itinerary",
    ],
    clothingNote:
      "Bring comfortable walking shoes with good grip for steps and uneven surfaces, plus warm layers and a light waterproof jacket for mountain areas above 2,000 metres.",
    sections: [
      {
        title: "Itinerary",
        days: [
          {
            label: "Day 1 · Arrival in Baku",
            description:
              "• Meet our representative at Heydar Aliyev International Airport and transfer to your hotel for check-in.\n• Enjoy free time until the evening.\n• Get together for a welcome dinner at a restaurant serving Azerbaijani cuisine.\n\nMeals included · Dinner\nOvernight · Baku",
          },
          {
            label: "Day 2 · Old Baku and the Palace of the Shirvanshahs",
            description:
              "• Join a local guide for a walking tour of Icherisheher, Baku's walled Old City.\n• See the Shamakhi Gates, part of the city's medieval fortifications.\n• View the Maiden Tower from the outside and hear the stories and legends behind one of Baku's best-known landmarks.\n• Explore the old market square.\n• Visit the 15th-century Palace of the Shirvanshahs and learn about the history of the Shirvan state and Azerbaijan’s architectural heritage.\n• Spend the afternoon exploring Baku at your own pace.\n\nMeals included · Breakfast and dinner\nOvernight · Baku",
          },
          {
            label: "Day 3 · Gobustan and the Mud Volcanoes",
            description:
              "• Leave Baku in the morning and head towards Gobustan.\n• Stop at historic oil derricks along the way to learn about Azerbaijan’s oil industry.\n• Visit the Gobustan Historical and Artistic Reserve to see its ancient rock carvings.\n• Continue to the area's famous mud volcanoes.\n• Return to Baku for some free time and a visit to the Heydar Aliyev Center.\n\nVisitor note · The Heydar Aliyev Center is open to visitors from 10:00 to 17:00. Access to the interior may be limited during events or special programmes. Visitors can still walk around the grounds, explore the outdoor exhibits and take photos.\n\nMeals included · Breakfast and dinner\nOvernight · Baku",
          },
          {
            label: "Day 4 · Baku to Sheki via Shamakhi",
            description:
              "• After breakfast, leave Baku for Sheki.\n• Stop in Shamakhi to visit the Yeddi Gumbez Mausoleum and the historic Juma Mosque.\n• Continue to Sheki and visit a shebeke workshop, where a local artisan demonstrates how traditional stained-glass panels are made.\n• Tour the Palace of the Sheki Khans, known for its colourful shebeke windows.\n• Enjoy dinner at a local restaurant serving Sheki specialities.\n\nOptional experience · A hands-on shebeke workshop is available by prior arrangement for an additional fee. The price is confirmed at the time of booking.\n\nMeals included · Breakfast and dinner\nOvernight · Sheki",
          },
          {
            label: "Day 5 · Sheki to Tbilisi via Kakheti",
            description:
              "• After breakfast, check out and head to the Balakan–Lagodekhi border crossing.\n• Once we clear border formalities, our Georgian team will meet us on the Georgian side for the journey through Kakheti.\n• Walk through the historic streets of Sighnaghi, learn about the town’s past and take in views over the Alazani Valley.\n• Visit a family winery, where our host will show us the qvevri and explain how these traditional clay vessels are used to make and store wine.\n• Sit down to lunch and a tasting of the family’s wines before continuing to Tbilisi for hotel check-in.\n\nBorder crossing · The time needed for border checks may affect how long we spend in Kakheti. If there is a delay, we'll prioritise the family winery visit and lunch with wine tasting.\n\nMeals included · Breakfast and lunch with wine tasting at a family winery\nOvernight · Tbilisi",
          },
          {
            label: "Day 6 · Old Tbilisi",
            description:
              "• Walk through Abanotubani, the historic district known for the brick domes of its sulphur baths.\n• Continue uphill towards Sololaki and explore its old streets, carved wooden balconies and tucked-away courtyards.\n• Hear about the architecture of these neighbourhoods and what everyday life was like in old Tbilisi.\n• Spend the afternoon exploring the city at your own pace.\n• In the evening, visit the famous sulphur baths if you wish, then enjoy dinner.\n\nMeals included · Breakfast and dinner\nOvernight · Tbilisi",
          },
          {
            label: "Day 7 · The Georgian Military Highway and Kazbegi",
            description:
              "• Leave Tbilisi along the Georgian Military Highway, one of Georgia's most scenic historic routes.\n• Stop at the Zhinvali Reservoir to learn about its history and take in views of the turquoise water and surrounding mountains.\n• Visit Ananuri Fortress, a medieval complex overlooking the reservoir, and explore its towers and churches.\n• Continue up to Jvari Pass, also known as Cross Pass, at approximately 2,395 metres above sea level. Stop at viewpoints along the way.\n• Arrive in Stepantsminda at the foot of Mount Kazbek.\n• Weather and road conditions permitting, take a 4×4 transfer to Gergeti Trinity Church. Visit the church and enjoy views of Mount Kazbek and the surrounding mountain valleys.\n• Return to Tbilisi.\n\nMeals included · Breakfast and dinner\nOvernight · Tbilisi",
          },
          {
            label: "Day 8 · Vardzia and Meskhetian Cooking with Natia",
            description:
              "• Leave Tbilisi in the morning for the Meskheti region.\n• Explore the cave complex of Vardzia with a local guide. Walk through its rock-cut corridors, see the monks’ cells, work and storage rooms, and visit the Church of the Dormition. Learn how daily life was organised in a monastery carved into the rock.\n• Continue to Meskhuri Oda, where Natia will introduce us to Meskhetian cooking traditions.\n• Join Natia for hands-on cooking workshops and try your hand at preparing traditional Meskhetian dishes.\n• Gather around the table for lunch and taste the dishes we’ve made together.\n• Return to Tbilisi.\n\nMeals included · Breakfast and a traditional Meskhetian lunch at Meskhuri Oda\nOvernight · Tbilisi",
          },
          {
            label: "Day 9 · From Bolnisi to Dream Park in Armenia",
            description:
              "• Leave Tbilisi in the morning for Bolnisi, historically known as Katharinenfeld. Walk through the German quarter, see the houses that remain and learn about the Swabian settlers who founded the community here.\n• Continue to the Sadakhlo–Bagratashen border crossing. After border formalities, our Armenian team will meet us on the Armenian side.\n• Travel to the Lori region and check in at Dream Park.\n• Take a walk around the grounds and surrounding area. An optional visit to Stepanavan Dendropark is also available.\n• Unwind in the evening with a sauna and an open-air hot tub, followed by a welcome dinner.\n\nMeals included · Breakfast and welcome dinner\nOvernight · Dream Park, Lori",
          },
          {
            label: "Day 10 · Lori Fortress, Haghpat and Sanahin",
            description:
              "• After breakfast, visit Lori Fortress before continuing to the UNESCO-listed monasteries of Haghpat and Sanahin. With a local guide, explore the monastery courtyards and churches and see their intricate stone carvings up close.\n• Join a local family for lunch and discover Lori’s home cooking. Try your hand at wrapping dolma in grape leaves and making either gata, a traditional Armenian sweet pastry, or lavash flatbread.\n• Return to Dream Park for dinner at the resort restaurant.\n\nMeals included · Breakfast, lunch with a local family and dinner at Dream Park\nOvernight · Dream Park, Lori",
          },
          {
            label: "Day 11 · Haghartsin Monastery, Lake Sevan and Yerevan",
            description:
              "• After breakfast, leave Dream Park for Haghartsin.\n• Visit Haghartsin Monastery and walk through its grounds, surrounded by forested mountain slopes.\n• Stop at Lake Sevan for time to enjoy the scenery and take photos.\n• Have lunch at a restaurant on the way to Yerevan.\n• Explore Armenia’s capital with a local guide and learn about its history as you visit the city’s main sights.\n• Enjoy dinner and check in at your hotel in Yerevan.\n\nMeals included · Breakfast, lunch en route and dinner in Yerevan\nOvernight · Yerevan",
          },
          {
            label: "Day 12 · Departure from Yerevan",
            description:
              "• Have breakfast at the hotel and check out.\n• Transfer to Zvartnots International Airport for your departure flight.\n\nMeals included · Breakfast",
          },
        ],
      },
      {
        title: "2027 Scheduled Departure Dates & Pricing",
        days: [
          {
            label: "2027 Departure Dates (12 days / 11 nights)",
            description:
              "• 9 May 2027 – 20 May 2027\n• 13 June 2027 – 24 June 2027\n• 11 July 2027 – 22 July 2027\n• 8 August 2027 – 19 August 2027\n• 12 September 2027 – 23 September 2027\n• 10 October 2027 – 21 October 2027\n\nMinimum group size · 6 travellers",
          },
          {
            label: "Pricing & Private Departures",
            description:
              "€2,390 per person sharing a twin room. Single rooms are available on request for an additional charge, subject to availability.\n\nTravelling with a group of 4 or more? We can arrange a private departure on dates that suit your group, subject to availability.",
          },
        ],
      },
      {
        title: "What's Not Included",
        days: [
          {
            label: "Excluded items",
            description:
              "• International flights to Baku and from Yerevan\n• Visa fees, where applicable, and travel insurance\n• Meals and drinks outside those listed as included\n• Optional activities and personal expenses\n• Single-room supplement, if requested",
          },
        ],
      },
      {
        title: "Essential Trip Information",
        days: [
          {
            label: "Flights & Airport Transfers",
            description:
              "This 12-day tour starts in Baku, Azerbaijan, and ends in Yerevan, Armenia. Book your arrival flight to Heydar Aliyev International Airport (GYD) and your departure flight from Zvartnots International Airport (EVN). International flights are booked separately. If you'd like help finding suitable flights, ask us for a quote when you book.\n\nArriving in Baku: Your arrival transfer is included if you arrive on Day 1 or if you book your pre-tour accommodation through Tour Provider Georgia. Please send us your flight number, arrival date and scheduled arrival time at least 14 days before your trip. After collecting your luggage and clearing customs, look for our representative in the Arrivals Hall, holding a sign with the Tour Provider Georgia logo. If your flight lands early, please wait in the Arrivals Hall at the agreed meeting point. If your flight is delayed by more than an hour or you can’t find your driver, call +995 555 33 88 07. Allow around one hour for the drive to your hotel, depending on traffic and the hotel's location. If you prefer to make your own way to the hotel, an official airport taxi service is available outside Terminal 1 (confirm the fare before setting off).\n\nDeparting from Yerevan: Your Day 12 transfer to Zvartnots International Airport is included. Please send us your departure flight details along with your arrival information so we can schedule your hotel pickup.",
          },
          {
            label: "Travelling Solo & Single Rooms",
            description:
              "Travelling solo? A private room for all 11 nights can be requested for an additional charge, subject to availability. Ask us for the single-room supplement when booking.",
          },
          {
            label: "Is This Trip Right for You?",
            description:
              "• Pace of the tour: You’ll visit three countries in 12 days. Expect full sightseeing days, some early starts and several longer drives. The itinerary shows where you have free time to rest or explore independently.\n• Walking and terrain: Expect walking tours, steps and uneven surfaces at some historic sites. Bring comfortable shoes with good grip. If you have mobility or accessibility needs, contact us before booking so we can discuss the route with you.\n• Weather and clothing: Mountain areas can be considerably cooler than the cities, especially above 2,000 metres. Pack layers and a light waterproof jacket. Mountain visits may be adjusted if weather or road conditions affect access.\n• Border crossings and luggage: Allow extra time for passport and customs checks. You may need to walk between checkpoints with your own luggage, so choose a bag you can comfortably carry or wheel.",
          },
          {
            label: "Passports, Visas & Border Crossings",
            description:
              "Check the entry requirements for all three countries and for any country where you change flights. Requirements depend on the passport you’ll travel with — check passport validity, visa eligibility and whether the visa you obtain is valid for the planned route before booking flights:\n• Azerbaijan: Official ASAN Visa portal (evisa.gov.az)\n• Georgia: Georgian Consular Portal (geoconsul.gov.ge) or official Georgian e-Visa portal (evisa.gov.ge)\n• Armenia: Armenian Ministry of Foreign Affairs visa checker (mfa.am)\n\nAzerbaijan to Georgia: This itinerary starts with an arrival by air in Baku and continues from Azerbaijan into Georgia via a land border. Azerbaijan's Ministry of Foreign Affairs currently permits foreign travellers to leave Azerbaijan via a land border (mfa.gov.az). The planned crossing is subject to operating rules, and we'll confirm the arrangements before departure. Keep your passport and any required visas accessible on border-crossing days.",
          },
          {
            label: "Travel Insurance",
            description:
              "Georgia requires visitors travelling as tourists to carry health and accident insurance valid for their entire stay in Georgia, including the dates of entry and departure. The policy must provide at least GEL 30,000 in coverage and be available in English or Georgian, either digitally or in print (geoconsul.gov.ge).\n\nFor the full tour, choose a policy that covers Azerbaijan, Georgia and Armenia and any optional activities you plan to join. Keep a copy of your policy and your insurer’s emergency assistance number handy.",
          },
        ],
      },
    ],
  };
}

function buildCaucasusOdysseyKa(): TourContent {
  return {
    title: "კავკასიური ოდისეა: აზერბაიჯანი, საქართველო და სომხეთი",
    routeLabel: "აზერბაიჯანი · საქართველო · სომხეთი · 12 დღე / 11 ღამე",
    subtitle:
      "ბაქოდან თბილისის გავლით ერევნამდე სამხრეთ კავკასიის ენები, ლანდშაფტები, არქიტექტურა და გემოები გზადაგზა იცვლება. თორმეტი დღის განმავლობაში მოვივლით სამი დედაქალაქის ისტორიულ ქუჩებს, ვნახავთ სასახლეებსა და მონასტრებს და დროს გავატარებთ ხელოსნებთან, მეღვინეებთან და ადგილობრივ ოჯახებთან, რომლებიც ცოცხალ ტრადიციებს ინახავენ.\n\nაზერბაიჯანში დავათვალიერებთ შირვანშაჰების სასახლეს და შექიში ვნახავთ, როგორ ქმნის ადგილობრივი ოსტატი შექის ხანების სასახლის ფერად „შებექეს“ ვიტრაჟებს. საქართველოში გავივლით ვარძიის კლდეში ნაკვეთ დერეფნებს და კახეთის საოჯახო მარანში გავიგებთ, როგორ იწურება ღვინო ქვევრში. სომხეთში, ჰაღპატისა და სანაჰინის მონასტრების მონახულების შემდეგ, ადგილობრივ ოჯახთან ერთად მოვამზადებთ ტრადიციულ ტოლმას ვაზის ფოთოლში.",
    outline: [
      "ბაქო: იჩერი-შეჰერი, შირვანშაჰების სასახლე, გობუსტანი და ტალახის ვულკანები",
      "შამახი და შექი: ჯუმას მეჩეთი, შებექეს სახელოსნო და შექის ხანების სასახლე",
      "კახეთი და ძველი თბილისი: სიღნაღი, საოჯახო ქვევრის მარანი და აბანოთუბანი",
      "საქართველოს სამხედრო გზა და ყაზბეგი: ანანური, ჯვრის უღელტეხილი და გერგეთი 4×4",
      "ვარძია, მესხური კულინარია ნათიასთან და ბოლნისის გერმანული უბანი",
      "სომხეთი: Dream Park (ლორი), იუნესკოს ჰაღპატი და სანაჰინი, ჰაღარწინი, სევანი და ერევანი",
    ],
    highlights: [
      "იჩერი-შეჰერი, ქალწულის კოშკი, შირვანშაჰების სასახლე და ჰეიდარ ალიევის ცენტრი",
      "გობუსტანის უძველესი კლდის მხატვრობა და ტალახის ვულკანები",
      "შექის ხანების სასახლე და ტრადიციული შებექეს ვიტრაჟების დემონსტრაცია",
      "სიღნაღი, ალაზნის ველი და ქვევრის ღვინის დეგუსტაცია საოჯახო მარანში",
      "ძველი თბილისი, აბანოთუბანი, საქართველოს სამხედრო გზა და გერგეთის სამება",
      "კლდეში ნაკვეთი ვარძია და მესხური კერძების მასტერკლასი ნათიასთან „მესხურ ოდაში“",
      "იუნესკოს მემკვიდრეობის ჰაღპატისა და სანაჰინის მონასტრები და ტოლმის, გათას ან ლავაშის მომზადება ადგილობრივ ოჯახში",
      "ჰაღარწინის მონასტერი, სევანის ტბა და ერევნის მიმოხილვითი ტური",
    ],
    includes: [
      "11 ღამის განთავსება აზერბაიჯანში, საქართველოსა და სომხეთში პროგრამის შესაბამისად",
      "აეროპორტის ტრანსფერები ბაქოს ჰეიდარ ალიევის საერთაშორისო აეროპორტიდან (პირველ დღეს და ჩვენთან ტურამდელი განთავსების დაჯავშნისას) და ერევნის ზვარტნოცის საერთაშორისო აეროპორტში მე-12 დღეს",
      "სრული ტრანსპორტირება მარშრუტის განმავლობაში, საზღვრისპირა ტრანსფერები და 4×4 ჯიპით ასვლა გერგეთის სამების ტაძართან (ყაზბეგი)",
      "ინგლისურენოვანი ან რუსულენოვანი პროფესიონალი გიდის მომსახურება სამივე ქვეყანაში",
      "პროგრამაში მითითებული კვება (საუზმე, სადილი და ვახშამი)",
      "პროგრამით გათვალისწინებული შესასვლელი ბილეთები და ადგილობრივი გამოცდილებები",
      "პროგრამაში ჩართული ხელოსნური და კულინარიული მასტერკლასები",
    ],
    clothingNote:
      "რეკომენდებულია კომფორტული, არასრიალა ძირის ფეხსაცმელი საფეხურებისა და უსწორმასწორო ბილიკებისთვის, ასევე თბილი ტანსაცმელი და მსუბუქი წყალგაუმტარი ქურთუკი 2 000 მეტრზე მაღალ მთიან მონაკვეთებზე.",
    sections: [
      {
        title: "დღიური პროგრამა",
        days: [
          {
            label: "დღე 1 · ჩამოსვლა ბაქოში",
            description:
              "• შეხვედრა ჩვენს წარმომადგენელთან ჰეიდარ ალიევის საერთაშორისო აეროპორტში და ტრანსფერი სასტუმროში განთავსებისთვის.\n• თავისუფალი დრო საღამომდე.\n• მისასალმებელი ვახშამი აზერბაიჯანული სამზარეულოს რესტორანში.\n\nკვება: ვახშამი\nღამისთევა: ბაქო",
          },
          {
            label: "დღე 2 · ძველი ბაქო და შირვანშაჰების სასახლე",
            description:
              "• საფეხმავლო ექსკურსია ადგილობრივ გიდთან ერთად იჩერი-შეჰერში — ბაქოს გალავნით შემოსაზღვრულ ძველ ქალაქში.\n• შამახის კარიბჭე — ქალაქის შუა საუკუნეების საფორტიფიკაციო ნაგებობის დათვალიერება.\n• ქალწულის კოშკის გარედან ნახვა და ბაქოს ერთ-ერთი ყველაზე ცნობილი სიმბოლოს ისტორიისა და ლეგენდების მოსმენა.\n• ძველი ბაზრის მოედნის დათვალიერება.\n• XV საუკუნის შირვანშაჰების სასახლის კომპლექსის მონახულება და შირვანის სახელმწიფოსა და აზერბაიჯანის არქიტექტურული მემკვიდრეობის გაცნობა.\n• დღის მეორე ნახევარში თავისუფალი დრო ბაქოში სასეირნოდ.\n\nკვება: საუზმე და ვახშამი\nღამისთევა: ბაქო",
          },
          {
            label: "დღე 3 · გობუსტანი და ტალახის ვულკანები",
            description:
              "• დილით გამგზავრება ბაქოდან გობუსტანის მიმართულებით.\n• გზად გაჩერება ისტორიულ ნავთობის კოშკურებთან და აზერბაიჯანის ნავთობის ინდუსტრიის ისტორიის გაცნობა.\n• გობუსტანის ისტორიულ-მხატვრული ნაკრძალის მონახულება უძველესი კლდის მხატვრობის სანახავად.\n• გამგზავრება რეგიონის ცნობილ ტალახის ვულკანებთან.\n• ბაქოში დაბრუნება, თავისუფალი დრო და ჰეიდარ ალიევის ცენტრის მონახულება.\n\nშენიშვნა ვიზიტორებისთვის: ჰეიდარ ალიევის ცენტრი ღიაა 10:00-დან 17:00-მდე. ღონისძიებების ან სპეციალური პროგრამების დროს შიდა სივრცეებში შესვლა შეიძლება შეზღუდული იყოს; სტუმრებს შეუძლიათ გარე ტერიტორიაზე გასეირნება, გარე ექსპონატების დათვალიერება და ფოტოების გადაღება.\n\nკვება: საუზმე და ვახშამი\nღამისთევა: ბაქო",
          },
          {
            label: "დღე 4 · ბაქო → შამახი → შექი",
            description:
              "• საუზმის შემდეგ გამგზავრება ბაქოდან შექისკენ.\n• გაჩერება შამახიში იედი-გუმბეზის მავზოლეუმისა და ისტორიული ჯუმას მეჩეთის მოსანახულებლად.\n• შექიში ჩასვლა და შებექეს სახელოსნოში სტუმრობა, სადაც ადგილობრივი ოსტატი ტრადიციული ვიტრაჟული პანელების დამზადების ტექნიკას გვიჩვენებს.\n• შექის ხანების სასახლის ტური, რომელიც ცნობილია თავისი ფერადი შებექეს ფანჯრებით.\n• ვახშამი ადგილობრივ რესტორანში შექის კერძებით.\n\nსურვილისამებრ: წინასწარი შეთანხმებით და დამატებითი საფასურით შესაძლებელია შებექეს პრაქტიკული მასტერკლასის გავლა (ფასი ზუსტდება დაჯავშნისას).\n\nკვება: საუზმე და ვახშამი\nღამისთევა: შექი",
          },
          {
            label: "დღე 5 · შექიდან კახეთის გავლით თბილისში",
            description:
              "• საუზმის შემდეგ სასტუმროდან გამოსვლა და გამგზავრება ბალაქენ–ლაგოდეხის სასაზღვრო გამშვებ პუნქტთან.\n• სასაზღვრო ფორმალობების გავლის შემდეგ ქართულ მხარეს დაგხვდებათ ჩვენი ადგილობრივი გუნდი და მოგზაურობა კახეთში გაგრძელდება.\n• გასეირნება სიღნაღის ისტორიულ ქუჩებში, ქალაქის წარსულის გაცნობა და ალაზნის ველის პანორამული ხედებით ტკბობა.\n• სტუმრობა საოჯახო მარანში, სადაც მასპინძელი გვაჩვენებს ქვევრებს და აგვიხსნის ღვინის დაყენებისა და შენახვის ტრადიციულ მეთოდს.\n• სადილი და ოჯახური ღვინოების დეგუსტაცია, რის შემდეგაც გავემგზავრებით თბილისში სასტუმროში განთავსებისთვის.\n\nსაზღვრის კვეთის შენიშვნა: სასაზღვრო შემოწმების ხანგრძლივობამ შესაძლოა გავლენა მოახდინოს კახეთში გასატარებელ დროზე. დაგვიანების შემთხვევაში პრიორიტეტი მიენიჭება საოჯახო მარნის მონახულებასა და სადილს ღვინის დეგუსტაციით.\n\nკვება: საუზმე და სადილი ღვინის დეგუსტაციით საოჯახო მარანში\nღამისთევა: თბილისი",
          },
          {
            label: "დღე 6 · ძველი თბილისი",
            description:
              "• ფეხით გასეირნება ისტორიულ აბანოთუბანში, რომელიც ცნობილია გოგირდის აბანოების აგურის გუმბათებით.\n• აღმასვლა სოლოლაკისკენ, ძველი ქუჩების, მოჩუქურთმებული ხის აივნებისა და მყუდრო თბილისური ეზოების დათვალიერება.\n• გიდის მონათხრობი ამ უბნების არქიტექტურასა და ძველი თბილისის ყოველდღიურ ცხოვრებაზე.\n• ნაშუადღევს თავისუფალი დრო ქალაქში დამოუკიდებელი სეირნობისთვის.\n• საღამოს, სურვილის შემთხვევაში, ცნობილი გოგირდის აბანოების მონახულება და ვახშამი.\n\nკვება: საუზმე და ვახშამი\nღამისთევა: თბილისი",
          },
          {
            label: "დღე 7 · საქართველოს სამხედრო გზა და ყაზბეგი",
            description:
              "• თბილისიდან გამგზავრება საქართველოს სამხედრო გზით — ქვეყნის ერთ-ერთი ყველაზე თვალწარმტაცი ისტორიული მარშრუტით.\n• გაჩერება ჟინვალის წყალსაცავთან, მისი ისტორიის გაცნობა და მთებით გარშემორტყმული ფირუზისფერი წყლის ხედებით ტკბობა.\n• ანანურის ციხის მონახულება — წყალსაცავის პირას მდებარე შუა საუკუნეების კომპლექსის კოშკებისა და ტაძრების დათვალიერება.\n• ასვლა ჯვრის უღელტეხილზე (დაახლოებით 2 395 მ ზღვის დონიდან) და გაჩერება პანორამულ მოედნებზე.\n• ჩასვლა სტეფანწმინდაში, მყინვარწვერის ძირას.\n• ამინდისა და გზის მდგომარეობის შესაბამისად, 4×4 ტრანსფერი გერგეთის სამების ეკლესიასთან, ტაძრის მონახულება და მყინვარწვერისა და ხეობების პანორამული ხედები.\n• დაბრუნება თბილისში.\n\nკვება: საუზმე და ვახშამი\nღამისთევა: თბილისი",
          },
          {
            label: "დღე 8 · ვარძია და მესხური კულინარია ნათიასთან",
            description:
              "• დილით გამგზავრება თბილისიდან მესხეთის რეგიონში.\n• ვარძიის კლდეში ნაკვეთი კომპლექსის დათვალიერება ადგილობრივ გიდთან ერთად: კლდეში გამოკვეთილი დერეფნები, ბერების სენაკები, სამეურნეო დარბაზები და ღვთისმშობლის მიძინების ტაძარი.\n• გადასვლა „მესხურ ოდაში“, სადაც ნათია გაგვაცნობს მესხური სამზარეულოს ტრადიციებს.\n• პრაქტიკული კულინარიული მასტერკლასები და ტრადიციული მესხური კერძების მომზადებაში მონაწილეობა.\n• საერთო სუფრა და ერთად მომზადებული კერძების დაგემოვნება, შემდეგ დაბრუნება თბილისში.\n\nკვება: საუზმე და ტრადიციული მესხური სადილი „მესხურ ოდაში“\nღამისთევა: თბილისი",
          },
          {
            label: "დღე 9 · ბოლნისიდან სომხეთის Dream Park-ში",
            description:
              "• დილით თბილისიდან გამგზავრება ბოლნისში (ისტორიული კატარინენფელდი): გასეირნება გერმანულ უბანში, შემორჩენილი სახლების ნახვა და შვაბი გადმოსახლებულების ისტორიის გაცნობა.\n• გზის გაგრძელება სადახლო–ბაგრატაშენის სასაზღვრო გამშვები პუნქტისკენ; სასაზღვრო პროცედურების შემდეგ სომხურ მხარეს დაგხვდებათ ჩვენი ადგილობრივი გუნდი.\n• გამგზავრება ლორის რეგიონში და განთავსება კომპლექსში Dream Park.\n• ტერიტორიისა და შემოგარენის დათვალიერება (სურვილის შემთხვევაში სტეფანავანის დენდროპარკის მონახულება).\n• საღამოს დასვენება საუნასა და ღია ცის ქვეშ ცხელ აბაზანაში, რასაც მოსდევს მისასალმებელი ვახშამი.\n\nკვება: საუზმე და მისასალმებელი ვახშამი\nღამისთევა: Dream Park, ლორი",
          },
          {
            label: "დღე 10 · ლორის ციხე, ჰაღპატი და სანაჰინი",
            description:
              "• საუზმის შემდეგ ლორის ციხის მონახულება, ხოლო შემდეგ იუნესკოს მსოფლიო მემკვიდრეობის სიაში შეტანილი ჰაღპატისა და სანაჰინის მონასტრების დათვალიერება ადგილობრივ გიდთან ერთად.\n• სადილზე სტუმრობა ადგილობრივ ოჯახში ლორის საოჯახო სამზარეულოს გასაცნობად: ვაზის ფოთოლში ტოლმის შეხვევა და ტრადიციული სომხური ნამცხვრის — გათას ან ლავაშის მომზადება.\n• დაბრუნება Dream Park-ში და ვახშამი კომპლექსის რესტორანში.\n\nკვება: საუზმე, სადილი ადგილობრივ ოჯახში და ვახშამი Dream Park-ში\nღამისთევა: Dream Park, ლორი",
          },
          {
            label: "დღე 11 · ჰაღარწინის მონასტერი, სევანის ტბა და ერევანი",
            description:
              "• საუზმის შემდეგ გამგზავრება Dream Park-დან ჰაღარწინისკენ.\n• ტყიანი მთის კალთებით გარშემორტყმული ჰაღარწინის მონასტრის მონახულება.\n• გაჩერება სევანის ტბასთან პეიზაჟებით ტკბობისა და ფოტოებისთვის.\n• სადილი რესტორანში ერევნისკენ მიმავალ გზაზე.\n• სომხეთის დედაქალაქის მიმოხილვითი ექსკურსია ადგილობრივ გიდთან ერთად და ქალაქის მთავარი ღირსშესანიშნაობების გაცნობა.\n• ვახშამი და განთავსება ერევნის სასტუმროში.\n\nკვება: საუზმე, სადილი გზად და ვახშამი ერევანში\nღამისთევა: ერევანი",
          },
          {
            label: "დღე 12 · გამგზავრება ერევნიდან",
            description:
              "• საუზმე სასტუმროში და ნომრების დატოვება.\n• ტრანსფერი ზვარტნოცის საერთაშორისო აეროპორტში გამგზავრებისთვის.\n\nკვება: საუზმე",
          },
        ],
      },
      {
        title: "2027 წლის გამგზავრების თარიღები და ღირებულება",
        days: [
          {
            label: "2027 წლის დაგეგმილი ჯგუფური თარიღები (12 დღე / 11 ღამე)",
            description:
              "• 9 მაისი 2027 — 20 მაისი 2027\n• 13 ივნისი 2027 — 24 ივნისი 2027\n• 11 ივლისი 2027 — 22 ივლისი 2027\n• 8 აგვისტო 2027 — 19 აგვისტო 2027\n• 12 სექტემბერი 2027 — 23 სექტემბერი 2027\n• 10 ოქტომბერი 2027 — 21 ოქტომბერი 2027\n\nჯგუფის მინიმალური რაოდენობა: 6 მოგზაური",
          },
          {
            label: "ფასი და ინდივიდუალური ტურები",
            description:
              "2 390 € ერთ ადამიანზე ორადგილიან ნომერში (TWIN) განთავსებისას. ერთადგილიანი ნომერი ხელმისაწვდომია მოთხოვნით, დამატებითი საფასურით, თავისუფალი ნომრების არსებობის მიხედვით.\n\nმოგზაურობთ 4 ან მეტ ადამიანთან ერთად? შეგვიძლია მოვაწყოთ ინდივიდუალური გამგზავრება თქვენი ჯგუფისთვის სასურველ თარიღებში (ხელმისაწვდომობის მიხედვით).",
          },
        ],
      },
      {
        title: "ღირებულებაში არ შედის",
        days: [
          {
            label: "დამატებითი ხარჯები",
            description:
              "• საერთაშორისო ავიაბილეთები ბაქოში ჩაფრენით და ერევნიდან გაფრენით\n• სავიზო მოსაკრებლები (საჭიროების შემთხვევაში) და სამოგზაურო დაზღვევა\n• პროგრამაში მიუთითებელი კვება და სასმელები\n• სურვილისამებრ აქტივობები და პირადი ხარჯები\n• ერთადგილიანი ნომრის დამატებითი საფასური (მოთხოვნის შემთხვევაში)",
          },
        ],
      },
      {
        title: "მნიშვნელოვანი ინფორმაცია ტურის შესახებ",
        days: [
          {
            label: "ფრენები და აეროპორტის ტრანსფერები",
            description:
              "12-დღიანი ტური იწყება ბაქოში (აზერბაიჯანი) და სრულდება ერევანში (სომხეთი). დაჯავშნეთ ჩაფრენა ჰეიდარ ალიევის საერთაშორისო აეროპორტში (GYD) და გაფრენა ზვარტნოცის საერთაშორისო აეროპორტიდან (EVN). საერთაშორისო ფრენები იჯავშნება ცალკე; სურვილის შემთხვევაში დაჯავშნისას მოგვმართეთ ფრენების შერჩევისთვის.\n\nჩამოსვლა ბაქოში: ტრანსფერი შედის, თუ ჩამოფრინდებით ტურის 1-ელ დღეს ან ტურამდელ განთავსებას დაჯავშნით Tour Provider Georgia-ს მეშვეობით. გთხოვთ გამოგვიგზავნოთ რეისის ნომერი, ჩამოფრენის თარიღი და დრო გამგზავრებამდე მინიმუმ 14 დღით ადრე. ბარგის მიღებისა და საბაჟო კონტროლის გავლის შემდეგ ჩამოსვლის დარბაზში დაგხვდებათ ჩვენი წარმომადგენელი Tour Provider Georgia-ს ლოგოიანი აბრით. რეისის 1 საათზე მეტით დაგვიანების ან მძღოლის ვერ პოვნის შემთხვევაში დარეკეთ ნომერზე +995 555 33 88 07. სასტუმრომდე მგზავრობას დაახლოებით 1 საათი სჭირდება; ტერმინალ 1-თან ასევე ხელმისაწვდომია ოფიციალური ტაქსის სერვისი (ფასი შეათანხმეთ ჩასხდომამდე).\n\nგამგზავრება ერევნიდან: მე-12 დღეს ზვარტნოცის აეროპორტში ტრანსფერი შედის ღირებულებაში — გთხოვთ გამოგვიგზავნოთ უკანა რეისის დეტალები ჩამოფრენის ინფორმაციასთან ერთად.",
          },
          {
            label: "მარტო მოგზაურობა და ერთადგილიანი ნომერი",
            description:
              "მოგზაურობთ მარტო? 11-ვე ღამის განმავლობაში ინდივიდუალური ნომრის მოთხოვნა შესაძლებელია დამატებითი საფასურით, თავისუფალი ნომრების არსებობის მიხედვით.",
          },
          {
            label: "შეგეფერებათ თუ არა ეს ტური?",
            description:
              "• ტურის ტემპი: 12 დღეში სამ ქვეყანას მოინახულებთ — გათვალისწინებულია დატვირთული ექსკურსიული დღეები, რამდენიმე ადრეული გასვლა და ხანგრძლივი მგზავრობები, ასევე თავისუფალი დრო დასვენებისთვის.\n• ფეხით სიარული და რელიეფი: ისტორიულ ძეგლებზე გვხვდება საფეხურები და უსწორმასწორო ზედაპირები; წამოიღეთ კომფორტული, არასრიალა ფეხსაცმელი. მობილობის განსაკუთრებული საჭიროების შემთხვევაში დაგვიკავშირდით დაჯავშნამდე.\n• ამინდი და ტანსაცმელი: მთიან რეგიონებში, განსაკუთრებით 2 000 მეტრზე მაღლა, საგრძნობლად გრილა — იქონიეთ თბილი ფენები და მსუბუქი წყალგაუმტარი ქურთუკი.\n• საზღვრები და ბარგი: საპასპორტო და საბაჟო კონტროლს შესაძლოა დამატებითი დრო დასჭირდეს, ხოლო გამშვებ პუნქტებს შორის ბარგით ფეხით გავლა მოგიწიოთ.",
          },
          {
            label: "პასპორტები, ვიზები და საზღვრის კვეთა",
            description:
              "ბილეთების შეძენამდე შეამოწმეთ სამივე ქვეყანაში შესვლისა და ტრანზიტის წესები თქვენი პასპორტის მიხედვით:\n• აზერბაიჯანი: ოფიციალური პორტალი ASAN Visa (evisa.gov.az)\n• საქართველო: საქართველოს საკონსულო პორტალი (geoconsul.gov.ge) ან ელექტრონული ვიზის პორტალი (evisa.gov.ge)\n• სომხეთი: სომხეთის საგარეო საქმეთა სამინისტროს სავიზო შემოწმება (mfa.am)\n\nაზერბაიჯანიდან საქართველოში: ტური იწყება ბაქოში ჩაფრენით და გრძელდება საქართველოში სახმელეთო საზღვრით გადასვლით. აზერბაიჯანის საგარეო საქმეთა სამინისტროს მოქმედი წესებით უცხოელ მოგზაურებს შეუძლიათ აზერბაიჯანის დატოვება სახმელეთო საზღვრით (mfa.gov.az). საზღვრის კვეთის დღეებში პასპორტი და საჭირო ვიზები ხელმისაწვდომ ადგილას იქონიეთ.",
          },
          {
            label: "სამოგზაურო დაზღვევა",
            description:
              "საქართველოში ტურისტული ვიზიტისთვის აუცილებელია ჯანმრთელობისა და უბედური შემთხვევის დაზღვევა მთელი ყოფნის პერიოდზე (შესვლისა და გასვლის დღეების ჩათვლით) მინიმუმ 30 000 ლარის დაფარვით, წარმოდგენილი ინგლისურ ან ქართულ ენაზე ელექტრონულ ან ბეჭდურ ფორმატში (geoconsul.gov.ge).\n\nსრული ტურისთვის შეარჩიეთ პოლისი, რომელიც მოქმედებს აზერბაიჯანში, საქართველოსა და სომხეთში და ფარავს დაგეგმილ აქტივობებს. იქონიეთ პოლისის ასლი და გადაუდებელი დახმარების ნომერი.",
          },
        ],
      },
    ],
  };
}

export function buildCaucasusOdysseyTourInput(): StoredTourInput & {
  id: string;
} {
  const locales: AppLocale[] = ["ka", "en", "ru", "zh"];
  const builders: Record<AppLocale, () => TourContent> = {
    ka: buildCaucasusOdysseyKa,
    en: buildCaucasusOdysseyEn,
    ru: () => caucasusOdysseyRu,
    zh: () => caucasusOdysseyZh,
  };

  return {
    id: CAUCASUS_ODYSSEY_ID,
    destinations: ["tbilisi"],
    meta: {
      durationKey: "11nights12days",
      priceFrom: 2390,
      minPeople: 6,
      popular: false,
      exclusive: false,
    },
    images: ["/dest/tbilisi/oldtbilisi.jpg"],
    content: Object.fromEntries(
      locales.map((locale) => [locale, builders[locale]()]),
    ) as Record<AppLocale, TourContent>,
  };
}
