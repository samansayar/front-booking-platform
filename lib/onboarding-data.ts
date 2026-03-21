export const onboardingData = {
    steps: [
      // ==========================================
      // بخش ۱: سوالات عمومی و دموگرافیک (Universal)
      // ==========================================
      {
        id: "user_type",
        type: "single_select" as const,
        title: "برای اینکه تجربه بهتری برات بسازیم ✨",
        description: "بگو تو کدوم دسته‌ای؟",
        options: [
          { id: "customer", label: "میخوام نوبت رزرو کنم", emoji: "📅" },
          { id: "salon_owner", label: "ارائه‌دهنده خدمات / مدیر هستم", emoji: "💼" },
          { id: "exploring", label: "فعلاً دارم بررسی می‌کنم", emoji: "🔍" },
        ],
      },
      {
        id: "city",
        type: "multi_select" as const,
        title: "برای پیشنهاد بهتر خدمات",
        description: "کدوم شهر ها میخوای برای انجام خدمات وقت رزرو کنی؟",
        optional: false,
        grid: 3,
        options: [
          { id: "nowshahr", label: "نوشهر" },
          { id: "nur", label: "نور" },
          { id: "royan", label: "رویان" },
          { id: "izadshahr", label: "ایزدشهر" },
          { id: "rostamrod", label: "رستمرود" },
          { id: "mahmoudabad", label: "محمودآباد" },
          { id: "chamestan", label: "چمستان" },
        ],
      },
      {
        id: "gender",
        type: "single_select" as const,
        title: "برای پیشنهاد بهتر خدمات",
        description: "جنسیتت رو مشخص می‌کنی؟",
        optional: true,
        options: [
          { id: "female", label: "خانم", emoji: "👩" },
          { id: "male", label: "آقا", emoji: "👨" },
          { id: "other", label: "ترجیح میدم نگم", emoji: "🤐" },
        ],
      },
      {
        id: "age_group", // NEW: برای تحلیل پرسونای مخاطب و رفتار مصرف‌کننده
        type: "single_select" as const,
        title: "تو کدوم رده سنی هستی؟",
        optional: true,
        options: [
          { id: "under_20", label: "زیر ۲۰ سال", emoji: "🐣" },
          { id: "20_30", label: "۲۰ تا ۳۰ سال", emoji: "🎓" },
          { id: "31_45", label: "۳۱ تا ۴۵ سال", emoji: "💼" },
          { id: "over_45", label: "بالای ۴۵ سال", emoji: "👑" },
        ],
      },

      // ==========================================
      // بخش ۲: مسیر مشتریان (Customer Flow)
      // ==========================================
      {
        id: "customer_services",
        type: "multi_select" as const,
        show_if: { user_type: ["customer"] },
        title: "بیشتر دنبال چه خدماتی هستی؟",
        description: "چند گزینه میتونی انتخاب کنی",
        options: [
          { id: "hair", label: "خدمات مو (رنگ، کراتین، کوتاهی)", emoji: "💇" },
          { id: "skin", label: "پوست و فیشیال", emoji: "🧖" },
          { id: "nails", label: "ناخن", emoji: "💅" },
          { id: "massage", label: "ماساژ و ریلکسی", emoji: "💆" },
          { id: "barber", label: "اصلاح و پیرایش", emoji: "✂️" },
          { id: "makeup", label: "میکاپ و شینیون", emoji: "💄" },
        ],
      },
      {
        id: "customer_loyalty", // NEW: آیا این مشتری نیاز به کشف سالن دارد یا فقط رزرو؟
        type: "single_select" as const,
        show_if: { user_type: ["customer"] },
        title: "معمولاً چطور سالن انتخاب می‌کنی؟",
        options: [
          { id: "loyal", label: "همیشه میرم پیش آرایشگر ثابت خودم", emoji: "🤝" },
          { id: "explorer", label: "دوست دارم سالن‌های جدید رو امتحان کنم", emoji: "🗺️" },
          { id: "deal_hunter", label: "هرجا تخفیف و قیمت بهتر داشته باشه", emoji: "🏷️" },
        ],
      },
      {
        id: "customer_frequency",
        type: "single_select" as const,
        show_if: { user_type: ["customer"] },
        title: "هر چند وقت یکبار به سالن/آرایشگاه میری؟",
        options: [
          { id: "weekly", label: "هفتگی", emoji: "📆" },
          { id: "monthly", label: "ماهانه", emoji: "🗓️" },
          { id: "few_months", label: "چند ماه یکبار", emoji: "⏳" },
          { id: "occasionally", label: "فقط برای مراسم و مهمونی‌ها", emoji: "🎉" },
        ],
      },
      {
        id: "customer_priority",
        type: "multi_select" as const, // Changed to multi_select for better data
        show_if: { user_type: ["customer"] },
        title: "مهم‌ترین فاکتورها برای انتخاب سالن چیه؟ (حداکثر ۲ مورد)",
        options: [
          { id: "price", label: "قیمت مناسب", emoji: "💰" },
          { id: "quality", label: "کیفیت کار و تخصص", emoji: "⭐" },
          { id: "hygiene", label: "تمیزی و بهداشت سالن", emoji: "🧼" }, // NEW
          { id: "distance", label: "نزدیک بودن به من", emoji: "📍" },
          { id: "reviews", label: "نظرات بقیه مشتریان", emoji: "💬" },
          { id: "availability", label: "نوبت‌دهی سریع و راحت", emoji: "⚡" },
        ],
      },
      {
        id: "customer_pain_point", // NEW: برای پروموت کردن ویژگی‌های اپ به مشتری
        type: "single_select" as const,
        show_if: { user_type: ["customer"] },
        title: "بیشتر از چه چیزی در سالن‌ها کلافه میشی؟",
        options: [
          { id: "waiting_time", label: "معطلی زیاد با وجود داشتن نوبت", emoji: "⏱️" },
          { id: "hard_booking", label: "سختی در پیدا کردن وقت خالی", emoji: "📞" },
          { id: "price_change", label: "تغییر قیمت در پایان کار", emoji: "💸" },
          { id: "forgetting", label: "فراموش کردن زمان نوبتم", emoji: "🤦" },
        ],
      },

      // ==========================================
      // بخش ۳: مسیر ارائه‌دهندگان خدمات (Professional Flow)
      // ==========================================
      {
        id: "professional_role", // NEW: تفکیک حیاتی بین مدیر و پرسنل مستقل
        type: "single_select" as const,
        show_if: { user_type: ["salon_owner"] },
        title: "مدل کاری شما به چه شکل هست؟",
        options: [
          { id: "manager_with_staff", label: "مدیر سالن هستم (دارای پرسنل)", emoji: "🏢" },
          { id: "independent_renter", label: "آرایشگر مستقلم (اجاره صندلی/درصدی)", emoji: "🪑" },
          { id: "solo_owner", label: "سالن اختصاصی دارم و تنها کار می‌کنم", emoji: "🙋" },
          { id: "home_service", label: "خدمات در محل/منزل ارائه میدم", emoji: "🚗" },
        ],
      },
      {
        id: "salon_type",
        type: "multi_select" as const, // Changed to multi: یک سالن میتواند هم ناخن باشد هم مو
        show_if: { user_type: ["salon_owner"] },
        title: "چه خدماتی ارائه می‌دید؟",
        options: [
          { id: "hair_color", label: "رنگ، لایت و کراتین", emoji: "🎨" },
          { id: "haircut_style", label: "کوتاهی و شینیون", emoji: "✂️" },
          { id: "nail_salon", label: "خدمات ناخن", emoji: "💅" },
          { id: "skin_clinic", label: "پوست، فیشیال و مژه", emoji: "🧴" },
          { id: "barbershop", label: "پیرایش مردانه", emoji: "💈" },
          { id: "massage", label: "ماساژ و اسپا", emoji: "💆" },
        ],
      },
      {
        id: "salon_team_size",
        type: "single_select" as const,
        show_if: { user_type: ["salon_owner"], professional_role: ["manager_with_staff"] }, // فقط به مدیران دارای پرسنل نشان داده شود
        title: "تیم شما چند نفره است؟",
        options: [
          { id: "2_5", label: "۲ تا ۵ نفر", emoji: "👥" },
          { id: "6_15", label: "۶ تا ۱۵ نفر", emoji: "👨‍👩‍👧‍👦" },
          { id: "16_plus", label: "بیش از ۱۵ نفر (سالن بزرگ)", emoji: "👑" },
        ],
      },
      {
        id: "salon_client_volume", // NEW: برای تخمین درآمد پلتفرم و ارائه پیشنهاد پلن‌های قیمتی
        type: "single_select" as const,
        show_if: { user_type: ["salon_owner"] },
        title: "به طور میانگین ماهانه چند مشتری دارید؟",
        options: [
          { id: "under_50", label: "کمتر از ۵۰ مشتری", emoji: "🌱" },
          { id: "50_150", label: "۵۰ تا ۱۵۰ مشتری", emoji: "🌿" },
          { id: "150_500", label: "۱۵۰ تا ۵۰۰ مشتری", emoji: "🌳" },
          { id: "over_500", label: "بیش از ۵۰۰ مشتری", emoji: "🔥" },
        ],
      },
      {
        id: "salon_booking_method",
        type: "multi_select" as const, // Multi-select makes more sense here
        show_if: { user_type: ["salon_owner"] },
        title: "الان مشتری‌ها چطور نوبت می‌گیرن؟ (میتونی چندتا انتخاب کنی)",
        options: [
          { id: "instagram", label: "دایرکت اینستاگرام", emoji: "📱" },
          { id: "whatsapp_telegram", label: "واتساپ / تلگرام", emoji: "💬" },
          { id: "phone", label: "تماس تلفنی", emoji: "📞" },
          { id: "walk_in", label: "حضوری", emoji: "🚶" },
          { id: "software", label: "نرم افزار یا سایت نوبت‌دهی", emoji: "💻" },
        ],
      },
      {
        id: "salon_biggest_problem",
        type: "multi_select" as const, // Changed to multi
        show_if: { user_type: ["salon_owner"] },
        title: "بزرگ‌ترین چالش‌های فعلی شما چیه؟ (حداکثر ۳ مورد)",
        options: [
          { id: "answering_messages", label: "وقت گیر بودن جواب دادن به پیام‌ها", emoji: "⌨️" },
          { id: "no_shows", label: "کنسلی‌های یهویی و فراموشی مشتری", emoji: "🚫" },
          { id: "empty_slots", label: "پر کردن وقت‌های خالی", emoji: "🕳️" },
          { id: "commission_math", label: "دردسر محاسبه درصد پرسنل", emoji: "🧮" },
          { id: "marketing", label: "جذب مشتری جدید", emoji: "📣" },
          { id: "accounting", label: "حسابداری و پیگیری واریزی‌ها", emoji: "📊" },
        ],
      }
    ],
  };
