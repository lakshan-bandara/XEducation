import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
  StatusBar,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ARTICLES,
  EFFECTS,
  FAQS,
  HELPLINES,
  QUIZ_QUESTIONS,
  VIDEO_PLACEHOLDERS,
  Article,
} from './src/data/educationData';

type Screen = 'home' | 'articles' | 'articleDetail' | 'effects' | 'videos' | 'faq' | 'quiz' | 'helplines';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const getTitle = () => {
    switch (screen) {
      case 'home': return 'XEducation';
      case 'articles': return 'පාඩම් සහ ලිපි';
      case 'articleDetail': return selectedArticle?.category || 'ලිපිය';
      case 'effects': return 'කායික හා මානසික බලපෑම්';
      case 'videos': return 'වීඩියෝ පාඩම්';
      case 'faq': return 'නිතර අසන ප්‍රශ්න';
      case 'quiz': return 'දැනුම මැනීම';
      case 'helplines': return 'හදිසි උපකාරක අංක';
    }
  };

  const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        {screen !== 'home' && (
          <TouchableOpacity onPress={goBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#006D77" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>{getTitle()}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {screen === 'home' && (
          <>
            <View style={styles.heroCard}>
              <Text style={styles.heroTitle}>XEducation වෙත සාදරයෙන් පිළිගනිමු</Text>
              <Text style={styles.heroSubtitle}>
                නිවැරදි ලිංගික අධ්‍යාපනය, කායික හා මානසික සෞඛ්‍යය සහ ආරක්ෂාව පිළිබඳ විශ්වාසදායක මගපෙන්වීම.
              </Text>
            </View>

            <View style={styles.noticeBox}>
              <Ionicons name="information-circle" size={20} color="#856404" />
              <Text style={styles.noticeText}>
                මෙය වයස 18+ තරුණ තරුණියන් සඳහා වූ අධ්‍යාපනික සහ සෞඛ්‍යමය යෙදුමකි. (100% Offline)
              </Text>
            </View>

            <Text style={styles.sectionHeading}>ප්‍රධාන අංශ</Text>

            <MenuCard icon="book" title="පාඩම් සහ ලිපි" subtitle="ලිංගික අධ්‍යාපනය, නීතිමය කරුණු සහ සෞඛ්‍යය" onPress={() => setScreen('articles')} />
            <MenuCard icon="heart" title="කායික හා මානසික බලපෑම්" subtitle="අනාරක්ෂිත සබඳතා නිසා ඇතිවන අවදානම් සහ විසඳුම්" onPress={() => setScreen('effects')} />
            <MenuCard icon="play-circle" title="වීඩියෝ පාඩම් (Placeholder)" subtitle="පසුව වීඩියෝ එක් කිරීමට සූදානම් කර ඇති අංශය" onPress={() => setScreen('videos')} />
            <MenuCard icon="help-circle" title="නිතර අසන ප්‍රශ්න (FAQ)" subtitle="ඔබට ඇති ගැටලු සඳහා පැහැදිලි පිළිතුරු" onPress={() => setScreen('faq')} />
            <MenuCard icon="checkmark-done-circle" title="දැනුම මැනීම (Quiz)" subtitle="ඔබේ දැනුම පරීක්ෂා කරගන්න" onPress={() => setScreen('quiz')} />
            <MenuCard icon="call" title="හදිසි උපකාරක අංක (Helplines)" subtitle="1938, 1929, 1333, 1990, 119 - ක්ෂණික ඇමතුම්" danger onPress={() => setScreen('helplines')} />
          </>
        )}

        {screen === 'articles' &&
          ARTICLES.map((article) => (
            <TouchableOpacity
              key={article.id}
              style={styles.card}
              onPress={() => {
                setSelectedArticle(article);
                setScreen('articleDetail');
              }}
            >
              <Text style={styles.badgeText}>{article.category}</Text>
              {article.image && (
                <Image
                  source={article.image}
                  style={{ width: '100%', height: 160, borderRadius: 10, marginVertical: 8 }}
                  resizeMode="cover"
                />
              )}
              <Text style={styles.cardTitle}>{article.title}</Text>
              <Text style={styles.cardBody}>{article.summary}</Text>
              <Text style={styles.metaText}>කියවීමට ගතවන කාලය: විනාඩි {article.readTimeMinutes}</Text>
            </TouchableOpacity>
          ))}

        {screen === 'articleDetail' && selectedArticle && (
          <View style={styles.card}>
            {selectedArticle.image && (
              <Image
                source={selectedArticle.image}
                style={{ width: '100%', height: 210, borderRadius: 12, marginBottom: 14 }}
                resizeMode="cover"
              />
            )}
            <Text style={styles.detailTitle}>{selectedArticle.title}</Text>
            <Text style={styles.detailContent}>{selectedArticle.content}</Text>
          </View>
        )}

        {screen === 'effects' &&
          EFFECTS.map((item, idx) => (
            <View key={idx} style={styles.card}>
              <Text style={[styles.badgeText, { color: item.type === 'කායික' ? '#D32F2F' : '#1976D2' }]}>
                {item.type} බලපෑම්
              </Text>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardBody}>{item.description}</Text>
              <Text style={styles.tipText}>වළක්වා ගැනීම: {item.preventionTip}</Text>
            </View>
          ))}

        {screen === 'videos' && (
          <>
            <View style={styles.infoBanner}>
              <Text style={styles.cardTitle}>වීඩියෝ පාඩම් (Placeholder)</Text>
              <Text style={styles.cardBody}>
                ඔබ සතුව ඇති වීඩියෝ පසුව assets/videos/ වෙත හෝ online link ලෙස මෙහි සම්බන්ධ කළ හැක.
              </Text>
            </View>
            {VIDEO_PLACEHOLDERS.map((v) => (
              <View key={v.id} style={styles.card}>
                <View style={styles.videoBox}>
                  <Ionicons name="play-circle-outline" size={48} color="#FFFFFFB3" />
                  <Text style={styles.videoHint}>{v.durationHint}</Text>
                </View>
                <Text style={styles.badgeText}>{v.category}</Text>
                <Text style={styles.cardTitle}>{v.title}</Text>
              </View>
            ))}
          </>
        )}

        {screen === 'faq' &&
          FAQS.map((faq, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.card}
              onPress={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.cardTitle, { flex: 1 }]}>{faq.question}</Text>
                <Ionicons name={expandedFaq === idx ? 'chevron-up' : 'chevron-down'} size={20} color="#555" />
              </View>
              {expandedFaq === idx && <Text style={[styles.cardBody, { marginTop: 8 }]}>{faq.answer}</Text>}
            </TouchableOpacity>
          ))}

        {screen === 'quiz' && (
          <View style={styles.card}>
            {quizFinished ? (
              <View style={{ alignItems: 'center', paddingVertical: 16 }}>
                <Text style={styles.detailTitle}>ප්‍රශ්නාවලිය අවසන්!</Text>
                <Text style={[styles.cardTitle, { marginVertical: 12 }]}>
                  ඔබේ ලකුණු: {score} / {QUIZ_QUESTIONS.length}
                </Text>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => {
                    setQuizIndex(0);
                    setSelectedOption(null);
                    setScore(0);
                    setQuizFinished(false);
                  }}
                >
                  <Text style={styles.primaryBtnText}>නැවත උත්සාහ කරන්න</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <Text style={styles.badgeText}>
                  ප්‍රශ්නය {quizIndex + 1} / {QUIZ_QUESTIONS.length}
                </Text>
                <Text style={[styles.cardTitle, { marginBottom: 12 }]}>{QUIZ_QUESTIONS[quizIndex].question}</Text>
                {QUIZ_QUESTIONS[quizIndex].options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === QUIZ_QUESTIONS[quizIndex].correctIndex;
                  let bg = '#F7F9FA';
                  if (selectedOption !== null) {
                    if (isCorrect) bg = '#D4EDDA';
                    else if (isSelected) bg = '#F8D7DA';
                  }
                  return (
                    <TouchableOpacity
                      key={idx}
                      disabled={selectedOption !== null}
                      style={[styles.optionBtn, { backgroundColor: bg }]}
                      onPress={() => {
                        setSelectedOption(idx);
                        if (isCorrect) setScore((s) => s + 1);
                      }}
                    >
                      <Text style={styles.cardBody}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
                {selectedOption !== null && (
                  <>
                    <View style={styles.infoBanner}>
                      <Text style={styles.cardBody}>පැහැදිලි කිරීම: {QUIZ_QUESTIONS[quizIndex].explanation}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={() => {
                        if (quizIndex + 1 < QUIZ_QUESTIONS.length) {
                          setQuizIndex((i) => i + 1);
                          setSelectedOption(null);
                        } else {
                          setQuizFinished(true);
                        }
                      }}
                    >
                      <Text style={styles.primaryBtnText}>
                        {quizIndex + 1 < QUIZ_QUESTIONS.length ? 'ඊළඟ ප්‍රශ්නය' : 'ප්‍රතිඵල බලන්න'}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}
          </View>
        )}

        {screen === 'helplines' &&
          HELPLINES.map((item, idx) => (
            <View key={idx} style={[styles.card, styles.rowBetween]}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardBody}>{item.description}</Text>
              </View>
              <TouchableOpacity style={styles.callBtn} onPress={() => Linking.openURL(`tel:${item.number}`)}>
                <Ionicons name="call" size={16} color="#FFF" />
                <Text style={styles.callBtnText}>{item.number}</Text>
              </TouchableOpacity>
            </View>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuCard({
  icon,
  title,
  subtitle,
  danger,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  danger?: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.menuCard, danger && { backgroundColor: '#FDECEA' }]}
      onPress={onPress}
    >
      <Ionicons name={icon} size={28} color={danger ? '#B3261E' : '#006D77'} />
      <View style={{ flex: 1, marginHorizontal: 14 }}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.metaText}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#888" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EAECEF',
  },
  backBtn: { marginRight: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1C1E' },
  scrollContent: { padding: 16, gap: 12 },
  heroCard: { backgroundColor: '#006D77', borderRadius: 16, padding: 20 },
  heroTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 6 },
  heroSubtitle: { fontSize: 14, color: '#E0FBFC', lineHeight: 20 },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  noticeText: { flex: 1, fontSize: 12, color: '#856404' },
  sectionHeading: { fontSize: 16, fontWeight: 'bold', color: '#1A1C1E', marginTop: 4 },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
  },
  card: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, elevation: 2 },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#006D77', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 4 },
  cardBody: { fontSize: 14, color: '#333333', lineHeight: 20 },
  metaText: { fontSize: 12, color: '#666666', marginTop: 4 },
  detailTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 12 },
  detailContent: { fontSize: 15, color: '#222222', lineHeight: 24 },
  tipText: { fontSize: 13, color: '#006D77', fontWeight: '600', marginTop: 8 },
  infoBanner: { backgroundColor: '#E0FBFC', padding: 12, borderRadius: 10, marginTop: 8 },
  videoBox: {
    height: 140,
    backgroundColor: '#1F2429',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  videoHint: { color: '#FFFFFFB3', fontSize: 12, marginTop: 6 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionBtn: { padding: 14, borderRadius: 10, marginVertical: 4, borderWidth: 1, borderColor: '#E0E0E0' },
  primaryBtn: { backgroundColor: '#006D77', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  primaryBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#B3261E',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  callBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
});
