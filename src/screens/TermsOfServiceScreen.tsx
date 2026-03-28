import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { Spacing, BorderRadius } from '../constants';
import { PressableScale } from '../components/common/PressableScale';

type Lang = 'fr' | 'ar';

interface Props {
  navigation: any;
}

const TERMS_URL = 'https://ayarayyoub.github.io/budget-tracker-privacy/terms.html';

const content: Record<Lang, {
  title: string;
  subtitle: string;
  updated: string;
  sections: { icon: string; heading: string; body: string[] }[];
  contactLabel: string;
  contactSub: string;
  footer: string;
}> = {
  fr: {
    title: "Conditions d'utilisation",
    subtitle: 'Budget Tracker — Veuillez lire attentivement',
    updated: "Dernière mise à jour : 29 mars 2026",
    sections: [
      {
        icon: 'hand-right-outline',
        heading: 'Acceptation des conditions',
        body: [
          "En téléchargeant ou en utilisant l'application Budget Tracker, vous acceptez d'être lié par ces conditions d'utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser l'application.",
        ],
      },
      {
        icon: 'phone-portrait-outline',
        heading: "Description de l'application",
        body: [
          "Budget Tracker est une application mobile de gestion des finances personnelles. Elle vous permet de :",
          "• Enregistrer et suivre vos transactions financières\n• Créer et gérer des catégories de dépenses\n• Planifier et surveiller votre budget mensuel\n• Visualiser des statistiques financières\n• Exporter vos données en CSV ou JSON",
          "L'application fonctionne entièrement hors ligne. Toutes vos données sont stockées localement sur votre appareil.",
        ],
      },
      {
        icon: 'person-outline',
        heading: 'Utilisation autorisée',
        body: [
          "Vous acceptez d'utiliser Budget Tracker uniquement à des fins légales et personnelles. Il vous est interdit de :",
          "• Modifier, décompiler ou désassembler l'application\n• Utiliser l'application à des fins commerciales sans autorisation écrite\n• Tenter de contourner les mesures de sécurité\n• Utiliser l'application d'une manière qui pourrait endommager ou surcharger nos systèmes",
        ],
      },
      {
        icon: 'shield-outline',
        heading: 'Responsabilité des données',
        body: [
          "Vous êtes seul responsable des données que vous saisissez dans l'application. Budget Tracker ne vérifie pas l'exactitude des informations financières que vous enregistrez.",
          "Nous vous recommandons fortement d'effectuer des sauvegardes régulières de vos données via la fonction d'exportation.",
          "⚠️ La désinstallation de l'application entraîne la suppression définitive et irréversible de toutes vos données locales.",
        ],
      },
      {
        icon: 'alert-circle-outline',
        heading: 'Limitation de responsabilité',
        body: [
          "Budget Tracker est fourni « tel quel », sans garantie d'aucune sorte. Nous ne pouvons être tenus responsables de :",
          "• La perte de données suite à une suppression ou un dysfonctionnement\n• Les décisions financières prises sur la base des données affichées\n• Les interruptions ou bugs de l'application\n• Tout dommage indirect résultant de l'utilisation de l'application",
        ],
      },
      {
        icon: 'storefront-outline',
        heading: 'Application gratuite',
        body: [
          "Budget Tracker est une application gratuite. Nous nous réservons le droit d'introduire des fonctionnalités premium payantes à l'avenir, mais les fonctionnalités de base resteront toujours gratuites.",
        ],
      },
      {
        icon: 'copy-outline',
        heading: 'Propriété intellectuelle',
        body: [
          "L'application Budget Tracker, y compris son code source, son design, ses icônes et son contenu, est protégée par les lois sur la propriété intellectuelle. Tous les droits sont réservés.",
          "Vous n'êtes autorisé qu'à utiliser l'application conformément à ces conditions. Aucune licence sur la propriété intellectuelle ne vous est accordée.",
        ],
      },
      {
        icon: 'refresh-outline',
        heading: 'Modifications des conditions',
        body: [
          "Nous nous réservons le droit de modifier ces conditions d'utilisation à tout moment. Les modifications seront publiées dans l'application et sur notre site web.",
          "En continuant à utiliser l'application après une mise à jour, vous acceptez les nouvelles conditions.",
        ],
      },
      {
        icon: 'globe-outline',
        heading: 'Droit applicable',
        body: [
          "Ces conditions sont régies par le droit marocain. Tout litige sera soumis à la compétence exclusive des tribunaux compétents du Maroc.",
        ],
      },
    ],
    contactLabel: 'Nous contacter',
    contactSub: "Pour toute question relative à ces conditions :",
    footer: "© 2026 Budget Tracker. Tous droits réservés.",
  },
  ar: {
    title: 'شروط الاستخدام',
    subtitle: 'Budget Tracker — يرجى القراءة بعناية',
    updated: 'آخر تحديث: 29 مارس 2026',
    sections: [
      {
        icon: 'hand-right-outline',
        heading: 'قبول الشروط',
        body: [
          'بتنزيل تطبيق Budget Tracker أو استخدامه، فإنك توافق على الالتزام بشروط الاستخدام هذه. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام التطبيق.',
        ],
      },
      {
        icon: 'phone-portrait-outline',
        heading: 'وصف التطبيق',
        body: [
          'Budget Tracker هو تطبيق جوال لإدارة الشؤون المالية الشخصية. يتيح لك:',
          '• تسجيل ومتابعة معاملاتك المالية\n• إنشاء وإدارة فئات المصروفات\n• التخطيط ومراقبة ميزانيتك الشهرية\n• عرض إحصائيات مالية\n• تصدير بياناتك بتنسيق CSV أو JSON',
          'يعمل التطبيق بالكامل دون اتصال بالإنترنت. جميع بياناتك مخزنة محليًا على جهازك.',
        ],
      },
      {
        icon: 'person-outline',
        heading: 'الاستخدام المسموح به',
        body: [
          'توافق على استخدام Budget Tracker لأغراض قانونية وشخصية فقط. يُحظر عليك:',
          '• تعديل أو فك تشفير أو تفكيك التطبيق\n• استخدام التطبيق لأغراض تجارية دون إذن كتابي\n• محاولة تجاوز إجراءات الأمان\n• استخدام التطبيق بطريقة قد تضر بأنظمتنا أو تثقل كاهلها',
        ],
      },
      {
        icon: 'shield-outline',
        heading: 'مسؤولية البيانات',
        body: [
          'أنت وحدك المسؤول عن البيانات التي تدخلها في التطبيق. لا يتحقق Budget Tracker من دقة المعلومات المالية التي تسجلها.',
          'نوصيك بشدة بعمل نسخ احتياطية منتظمة لبياناتك عبر ميزة التصدير.',
          '⚠️ إلغاء تثبيت التطبيق يؤدي إلى حذف جميع بياناتك المحلية بشكل نهائي وغير قابل للاسترداد.',
        ],
      },
      {
        icon: 'alert-circle-outline',
        heading: 'تحديد المسؤولية',
        body: [
          'يُقدَّم Budget Tracker "كما هو" دون أي ضمان من أي نوع. لا يمكن مساءلتنا عن:',
          '• فقدان البيانات بسبب الحذف أو الخلل\n• القرارات المالية المتخذة بناءً على البيانات المعروضة\n• انقطاعات التطبيق أو أخطائه\n• أي ضرر غير مباشر ناتج عن استخدام التطبيق',
        ],
      },
      {
        icon: 'storefront-outline',
        heading: 'التطبيق مجاني',
        body: [
          'Budget Tracker تطبيق مجاني. نحتفظ بحق تقديم ميزات مدفوعة في المستقبل، لكن الميزات الأساسية ستبقى مجانية دائمًا.',
        ],
      },
      {
        icon: 'copy-outline',
        heading: 'الملكية الفكرية',
        body: [
          'تطبيق Budget Tracker، بما في ذلك كوده المصدري وتصميمه وأيقوناته ومحتواه، محمي بموجب قوانين الملكية الفكرية. جميع الحقوق محفوظة.',
          'يُسمح لك فقط باستخدام التطبيق وفقًا لهذه الشروط. لا يُمنح لك أي ترخيص على الملكية الفكرية.',
        ],
      },
      {
        icon: 'refresh-outline',
        heading: 'تعديل الشروط',
        body: [
          'نحتفظ بحق تعديل شروط الاستخدام هذه في أي وقت. ستُنشر التعديلات في التطبيق وعلى موقعنا الإلكتروني.',
          'باستمرارك في استخدام التطبيق بعد أي تحديث، فإنك تقبل الشروط الجديدة.',
        ],
      },
      {
        icon: 'globe-outline',
        heading: 'القانون المطبق',
        body: [
          'تخضع هذه الشروط للقانون المغربي. يختص بالفصل في أي نزاع المحاكم المختصة في المغرب.',
        ],
      },
    ],
    contactLabel: 'تواصل معنا',
    contactSub: 'لأي استفسار يتعلق بهذه الشروط:',
    footer: '© 2026 Budget Tracker. جميع الحقوق محفوظة.',
  },
};

export const TermsOfServiceScreen: React.FC<Props> = ({ navigation }) => {
  const theme = useTheme();
  const [lang, setLang] = useState<Lang>('fr');
  const t = content[lang];
  const isRTL = lang === 'ar';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <PressableScale
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </PressableScale>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {lang === 'fr' ? 'Conditions' : 'الشروط'}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Language switcher */}
      <View style={[styles.langBar, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        {(['fr', 'ar'] as Lang[]).map(l => (
          <TouchableOpacity
            key={l}
            style={[
              styles.langBtn,
              { borderColor: lang === l ? theme.colors.primary : theme.colors.border },
              lang === l && { backgroundColor: theme.colors.primary },
            ]}
            onPress={() => setLang(l)}
          >
            <Text style={[styles.langBtnText, { color: lang === l ? '#fff' : theme.colors.textSecondary }]}>
              {l === 'fr' ? '🇫🇷 Français' : '🇲🇦 العربية'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: '#8B5CF6' }]}>
          <Text style={styles.heroEmoji}>📋</Text>
          <Text style={[styles.heroTitle, isRTL && styles.rtl]}>{t.title}</Text>
          <Text style={[styles.heroSub, isRTL && styles.rtl]}>{t.subtitle}</Text>
        </View>

        {/* Updated date */}
        <View style={[styles.dateBadge, { backgroundColor: '#8B5CF6' + '15' }]}>
          <Ionicons name="calendar-outline" size={14} color="#8B5CF6" />
          <Text style={[styles.dateBadgeText, { color: '#8B5CF6' }, isRTL && styles.rtl]}>
            {t.updated}
          </Text>
        </View>

        {/* Sections */}
        {t.sections.map((sec, idx) => (
          <View
            key={idx}
            style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
          >
            <View style={[styles.cardHeader, isRTL && styles.rowReverse]}>
              <View style={[styles.iconWrap, { backgroundColor: '#8B5CF6' + '15' }]}>
                <Ionicons name={sec.icon as any} size={20} color="#8B5CF6" />
              </View>
              <Text style={[styles.cardTitle, { color: theme.colors.text }, isRTL && styles.rtl]}>
                {sec.heading}
              </Text>
            </View>
            {sec.body.map((para, pi) => (
              <Text
                key={pi}
                style={[styles.cardBody, { color: theme.colors.textSecondary }, isRTL && styles.rtl]}
              >
                {para}
              </Text>
            ))}
          </View>
        ))}

        {/* Contact */}
        <View style={[styles.contactCard, { backgroundColor: '#8B5CF6' + '10', borderColor: '#8B5CF6' + '30' }]}>
          <Text style={styles.contactEmoji}>📬</Text>
          <Text style={[styles.contactTitle, { color: theme.colors.text }, isRTL && styles.rtl]}>
            {t.contactLabel}
          </Text>
          <Text style={[styles.contactSub, { color: theme.colors.textSecondary }, isRTL && styles.rtl]}>
            {t.contactSub}
          </Text>
          <TouchableOpacity onPress={() => Linking.openURL('mailto:ayar.ayyoub@gmail.com')}>
            <Text style={[styles.contactEmail, { color: '#8B5CF6' }]}>
              ayar.ayyoub@gmail.com
            </Text>
          </TouchableOpacity>
        </View>

        {/* View online */}
        <TouchableOpacity
          style={[styles.webBtn, { borderColor: theme.colors.border }]}
          onPress={() => Linking.openURL(TERMS_URL)}
        >
          <Ionicons name="open-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.webBtnText, { color: theme.colors.textSecondary }]}>
            {lang === 'fr' ? 'Voir en ligne' : 'عرض على الإنترنت'}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.footer, { color: theme.colors.textSecondary }, isRTL && styles.rtl]}>
          {t.footer}
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  backBtn: { padding: 4 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },

  langBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  langBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
  },
  langBtnText: { fontSize: 13, fontWeight: '600' },

  scroll: { padding: Spacing.md },

  hero: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heroEmoji: { fontSize: 40, marginBottom: 10 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 6 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 14, textAlign: 'center' },

  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
  },
  dateBadgeText: { fontSize: 13, fontWeight: '600' },

  card: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', flex: 1 },
  cardBody: { fontSize: 14, lineHeight: 22, marginBottom: 8 },

  contactCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  contactEmoji: { fontSize: 32, marginBottom: 10 },
  contactTitle: { fontSize: 17, fontWeight: '700', marginBottom: 6, textAlign: 'center' },
  contactSub: { fontSize: 13, marginBottom: 10, textAlign: 'center' },
  contactEmail: { fontSize: 15, fontWeight: '600' },

  webBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  webBtnText: { fontSize: 14 },

  footer: { textAlign: 'center', fontSize: 12, marginBottom: 8 },

  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  rowReverse: { flexDirection: 'row-reverse' },
});
