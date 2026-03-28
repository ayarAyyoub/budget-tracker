import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  I18nManager,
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

const POLICY_URL = 'https://ayarAyyoub.github.io/budget-tracker-privacy/';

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
    title: 'Politique de confidentialité',
    subtitle: 'Budget Tracker — Gérez vos finances en toute confiance',
    updated: 'Dernière mise à jour : 28 mars 2026',
    sections: [
      {
        icon: 'shield-checkmark-outline',
        heading: 'Notre engagement envers votre vie privée',
        body: [
          'Chez Budget Tracker, la protection de votre vie privée est notre priorité absolue. Cette politique explique comment nous collectons, utilisons et protégeons vos données.',
          '✅ Budget Tracker ne vend jamais vos données personnelles à des tiers.',
        ],
      },
      {
        icon: 'bar-chart-outline',
        heading: 'Données collectées',
        body: [
          'Données stockées localement sur votre appareil :',
          '• Transactions financières (montant, catégorie, date, description)\n• Catégories personnalisées créées par l\'utilisateur\n• Paramètres de l\'application (devise, budget mensuel, préférences)\n• Données de budget planifiées',
          'Données de diagnostic (anonymes) : En cas de plantage, des rapports techniques anonymisés peuvent être envoyés via Sentry. Ces rapports ne contiennent aucune donnée financière personnelle.',
        ],
      },
      {
        icon: 'phone-portrait-outline',
        heading: 'Stockage local uniquement',
        body: [
          'Toutes vos données financières sont stockées exclusivement sur votre appareil dans une base de données SQLite locale.',
          '⚠️ Aucune donnée financière n\'est envoyée sur nos serveurs ni sur internet.',
          '🗑️ La désinstallation de l\'application supprime définitivement toutes vos données.',
        ],
      },
      {
        icon: 'people-outline',
        heading: 'Partage des données',
        body: [
          'Nous ne partageons vos données personnelles avec aucun tiers, sauf dans les cas suivants :',
          '• Exportation initiée par vous (CSV ou JSON) — entièrement sous votre contrôle\n• Rapports de plantage anonymes via Sentry — sans données financières',
        ],
      },
      {
        icon: 'lock-closed-outline',
        heading: 'Autorisations requises',
        body: [
          '• Stockage : Pour sauvegarder votre base de données locale et exporter vos fichiers.\n• Internet (facultatif) : Uniquement pour les rapports de diagnostic anonymes.',
        ],
      },
      {
        icon: 'body-outline',
        heading: 'Protection des mineurs',
        body: [
          'Budget Tracker n\'est pas destiné aux enfants de moins de 13 ans. Nous ne collectons pas sciemment de données personnelles auprès d\'enfants.',
        ],
      },
      {
        icon: 'document-text-outline',
        heading: 'Modifications de cette politique',
        body: [
          'Nous pouvons mettre à jour cette politique périodiquement. Toute modification sera publiée sur cette page avec une nouvelle date d\'entrée en vigueur.',
        ],
      },
    ],
    contactLabel: 'Nous contacter',
    contactSub: 'Pour toute question concernant cette politique :',
    footer: '© 2026 Budget Tracker. Tous droits réservés.',
  },
  ar: {
    title: 'سياسة الخصوصية',
    subtitle: 'Budget Tracker — أدِر أموالك بكل ثقة',
    updated: 'آخر تحديث: 28 مارس 2026',
    sections: [
      {
        icon: 'shield-checkmark-outline',
        heading: 'التزامنا بخصوصيتك',
        body: [
          'في Budget Tracker، تُعدّ حماية خصوصيتك أولويتنا القصوى. توضح هذه السياسة كيفية جمع بياناتك واستخدامها وحمايتها.',
          '✅ لا يقوم Budget Tracker ببيع بياناتك الشخصية لأي طرف ثالث.',
        ],
      },
      {
        icon: 'bar-chart-outline',
        heading: 'البيانات التي نجمعها',
        body: [
          'البيانات المخزنة محليًا على جهازك:',
          '• المعاملات المالية (المبلغ، الفئة، التاريخ، الوصف)\n• الفئات المخصصة التي أنشأها المستخدم\n• إعدادات التطبيق (العملة، الميزانية الشهرية، التفضيلات)\n• بيانات الميزانية المخططة',
          'بيانات التشخيص (مجهولة المصدر): في حال حدوث عطل، قد تُرسل تقارير تقنية مجهولة المصدر عبر Sentry. لا تحتوي هذه التقارير على أي بيانات مالية شخصية.',
        ],
      },
      {
        icon: 'phone-portrait-outline',
        heading: 'التخزين المحلي فقط',
        body: [
          'جميع بياناتك المالية مخزنة حصريًا على جهازك في قاعدة بيانات SQLite محلية.',
          '⚠️ لا تُرسل أي بيانات مالية إلى خوادمنا أو عبر الإنترنت.',
          '🗑️ إلغاء تثبيت التطبيق يحذف جميع بياناتك نهائيًا.',
        ],
      },
      {
        icon: 'people-outline',
        heading: 'مشاركة البيانات',
        body: [
          'لا نشارك بياناتك الشخصية مع أي طرف ثالث، إلا في الحالات التالية:',
          '• التصدير بمبادرة منك (CSV أو JSON) — خاضع تمامًا لسيطرتك\n• تقارير الأعطال المجهولة عبر Sentry — دون بيانات مالية',
        ],
      },
      {
        icon: 'lock-closed-outline',
        heading: 'الأذونات المطلوبة',
        body: [
          '• التخزين: لحفظ قاعدة البيانات المحلية وتصدير ملفاتك.\n• الإنترنت (اختياري): فقط لإرسال تقارير التشخيص المجهولة.',
        ],
      },
      {
        icon: 'body-outline',
        heading: 'حماية القاصرين',
        body: [
          'Budget Tracker غير مخصص للأطفال دون سن 13 عامًا. لا نجمع عن قصد أي بيانات شخصية من الأطفال.',
        ],
      },
      {
        icon: 'document-text-outline',
        heading: 'تغييرات هذه السياسة',
        body: [
          'قد نقوم بتحديث سياسة الخصوصية هذه بشكل دوري. سيتم نشر أي تغييرات على هذه الصفحة مع تاريخ سريان جديد.',
        ],
      },
    ],
    contactLabel: 'تواصل معنا',
    contactSub: 'لأي استفسار يتعلق بسياسة الخصوصية هذه:',
    footer: '© 2026 Budget Tracker. جميع الحقوق محفوظة.',
  },
};

export const PrivacyPolicyScreen: React.FC<Props> = ({ navigation }) => {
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
          {lang === 'fr' ? 'Confidentialité' : 'الخصوصية'}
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

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.heroEmoji}>💰</Text>
          <Text style={[styles.heroTitle, isRTL && styles.rtl]}>{t.title}</Text>
          <Text style={[styles.heroSub, isRTL && styles.rtl]}>{t.subtitle}</Text>
        </View>

        {/* Updated date */}
        <View style={[styles.dateBadge, { backgroundColor: theme.colors.primary + '15' }]}>
          <Ionicons name="calendar-outline" size={14} color={theme.colors.primary} />
          <Text style={[styles.dateBadgeText, { color: theme.colors.primary }, isRTL && styles.rtl]}>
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
              <View style={[styles.iconWrap, { backgroundColor: theme.colors.primary + '15' }]}>
                <Ionicons name={sec.icon as any} size={20} color={theme.colors.primary} />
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
        <View style={[styles.contactCard, { backgroundColor: theme.colors.primary + '10', borderColor: theme.colors.primary + '30' }]}>
          <Text style={styles.contactEmoji}>📬</Text>
          <Text style={[styles.contactTitle, { color: theme.colors.text }, isRTL && styles.rtl]}>
            {t.contactLabel}
          </Text>
          <Text style={[styles.contactSub, { color: theme.colors.textSecondary }, isRTL && styles.rtl]}>
            {t.contactSub}
          </Text>
          <TouchableOpacity onPress={() => Linking.openURL('mailto:ayar.ayyoub@gmail.com')}>
            <Text style={[styles.contactEmail, { color: theme.colors.primary }]}>
              ayar.ayyoub@gmail.com
            </Text>
          </TouchableOpacity>
        </View>

        {/* View online */}
        <TouchableOpacity
          style={[styles.webBtn, { borderColor: theme.colors.border }]}
          onPress={() => Linking.openURL(POLICY_URL)}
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
