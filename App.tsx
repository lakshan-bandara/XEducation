import React, { useEffect, useRef, useState } from 'react';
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
  Platform,
  RefreshControl,
  Modal,
  FlatList,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { VideoView, useVideoPlayer } from 'expo-video';
import {
  ARTICLES,
  EFFECTS,
  FAQS,
  HELPLINES,
  QUIZ_QUESTIONS,
  VIDEO_PLACEHOLDERS,
  R2_BASE_URL,
  Article,
} from './src/data/educationData';

type Screen = 'home' | 'articles' | 'articleDetail' | 'effects' | 'videos' | 'faq' | 'quiz' | 'helplines';

export default function App() {
  const scrollRef = useRef<ScrollView>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [screen, setScreen] = useState<Screen>('home');
  const [articles, setArticles] = useState<Article[]>(ARTICLES);
  const [videos, setVideos] = useState<any[]>(VIDEO_PLACEHOLDERS);
  const [quizQuestions, setQuizQuestions] = useState(QUIZ_QUESTIONS);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [pendingSensitiveArticle, setPendingSensitiveArticle] = useState<Article | null>(null);
  const [viewerImages, setViewerImages] = useState<string[]>([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const loadRemoteArticles = async () => {
    try {
      const res = await fetch(`${R2_BASE_URL}/articles.json?t=${Date.now()}`);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.articles) && data.articles.length > 0) {
          setArticles(data.articles);
        }
        if (data && Array.isArray(data.videos) && data.videos.length > 0) {
          setVideos(data.videos);
        }
        if (data && Array.isArray(data.quizQuestions) && data.quizQuestions.length > 0) {
          setQuizQuestions(data.quizQuestions);
        }
      }
    } catch {
      // Offline fallback
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRemoteArticles();
    setRefreshing(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 1600);
    loadRemoteArticles();
    const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleDeepLink = (url: string | null) => {
      if (!url) return;
      const match = url.match(/article\/([^/?#]+)/);
      if (match && match[1]) {
        const found = articles.find((a) => a.id === match[1]);
        if (found) {
          setSelectedArticle(found);
          setScreen('articleDetail');
          setShowSplash(false);
        }
      }
    };
    Linking.getInitialURL().then(handleDeepLink);
    const sub = Linking.addEventListener('url', (event) => handleDeepLink(event.url));
    return () => sub.remove();
  }, [articles]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [screen]);

  if (showSplash) {
    const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#006D77" />
        <Image
          source={require('./assets/app-icon.png')}
          style={{ width: 110, height: 110, borderRadius: 24, marginBottom: 20 }}
          resizeMode="contain"
        />
        <Text style={styles.splashTitle}>X Education</Text>
        <Text style={styles.splashSubtitle}>නිවැරදි දැනුම • සුරක්ෂිත හෙටක්</Text>
        <Text style={{ fontSize: 12, color: '#E0FBFC', marginTop: 12, opacity: 0.85 }}>v1.1.0</Text>
      </View>
    );
  }

  const getTitle = () => {
    switch (screen) {
      case 'home': return 'X Education';
      case 'articles': return 'පාඩම් සහ ලිපි';
      case 'articleDetail': return selectedArticle?.category || 'ලිපිය';
      case 'effects': return 'කායික හා මානසික බලපෑම්';
      case 'videos': return 'වීඩියෝ පාඩම්';
      case 'faq': return 'නිතර අසන ප්‍රශ්න';
      case 'quiz': return 'දැනුම මැනීම';
      case 'helplines': return 'හදිසි උපකාරක අංක';
    }
  };

  const openImageViewer = (article: Article, targetUrl?: string) => {
    const imgs: string[] = [];
    if (article.imageUrl) imgs.push(article.imageUrl);
    const inlineMatches = article.content.match(/https?:\/\/[^\s]+\.(?:jpeg|jpg|png|webp)(?:\?[^\s]*)?/gi) || [];
    inlineMatches.forEach((u) => {
      if (!imgs.includes(u)) imgs.push(u);
    });
    if (imgs.length === 0) return;
    const idx = targetUrl ? Math.max(0, imgs.indexOf(targetUrl)) : 0;
    setViewerImages(imgs);
    setViewerIndex(idx);
  };

  const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        {screen !== 'home' ? (
          <TouchableOpacity onPress={goBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#006D77" />
          </TouchableOpacity>
        ) : (
          <Image
            source={require('./assets/app-icon.png')}
            style={{ width: 32, height: 32, borderRadius: 8, marginRight: 10 }}
            resizeMode="contain"
          />
        )}
        <Text style={[styles.headerTitle, { flex: 1 }]}>{getTitle()}</Text>
        {screen === 'articleDetail' && selectedArticle && (
          <TouchableOpacity
            onPress={() => {
              Share.share({
                message: `📖 ${selectedArticle.title}\n\n${selectedArticle.content}\n\n🔗 XEducation App එකෙන් කියවන්න: xeducation://article/${selectedArticle.id}`,
              });
            }}
            style={{ padding: 4 }}
          >
            <Ionicons name="share-social-outline" size={24} color="#006D77" />
          </TouchableOpacity>
        )}
      </View>

      {(screen === 'articles' || screen === 'articleDetail') && (
        <FlatList
          style={{ flex: 1, display: screen === 'articles' ? 'flex' : 'none' }}
          data={articles}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.scrollContent}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          windowSize={5}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006D77']} />}
          renderItem={({ item: article }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => {
                if (article.isSensitive) {
                  setPendingSensitiveArticle(article);
                } else {
                  setSelectedArticle(article);
                  setScreen('articleDetail');
                }
              }}
            >
              <Text style={styles.badgeText}>{article.category}</Text>
              {(article.imageUrl || article.image) && (
                <Image
                  source={article.imageUrl ? { uri: article.imageUrl } : article.image}
                  style={styles.articleThumb}
                  resizeMode="contain"
                />
              )}
              <Text style={styles.cardTitle}>{article.title}</Text>
              <Text style={styles.cardBody}>{article.summary}</Text>
              <Text style={styles.metaText}>කියවීමට ගතවන කාලය: විනාඩි {article.readTimeMinutes}</Text>
            </TouchableOpacity>
          )}
        />
      )}
      {screen === 'videos' && (
        <FlatList
          style={{ flex: 1 }}
          data={videos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.scrollContent}
          initialNumToRender={4}
          maxToRenderPerBatch={3}
          windowSize={3}
          removeClippedSubviews
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006D77']} />}
          renderItem={({ item: v }) => (
            <View style={styles.card}>
              {v.videoUrl ? (
                <InAppVideoPlayer url={v.videoUrl} />
              ) : (
                <View style={styles.videoBox}>
                  <Ionicons name="play-circle-outline" size={48} color="#FFFFFFB3" />
                  <Text style={styles.videoHint}>{v.durationHint}</Text>
                </View>
              )}
              <Text style={styles.badgeText}>{v.category}</Text>
              <Text style={styles.cardTitle}>{v.title}</Text>
              {v.description && <Text style={styles.cardBody}>{v.description}</Text>}
            </View>
          )}
        />
      )}
      {screen !== 'articles' && screen !== 'videos' && (
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#006D77']} />}
      >
        {screen === 'home' && (
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>18+ අධ්‍යාපනික • 100% Offline</Text>
              </View>
              <Text style={styles.heroTitle}>ආයුබෝවන්! XEducation වෙත සාදරයෙන් පිළිගනිමු</Text>
              <Text style={styles.heroSubtitle}>
                නිවැරදි ලිංගික අධ්‍යාපනය, කායික හා මානසික සෞඛ්‍යය සහ ආරක්ෂාව පිළිබඳ විශ්වාසදායක මගපෙන්වීම.
              </Text>
            </View>

            <Text style={styles.sectionHeading}>ප්‍රධාන අංශ</Text>

            <View style={styles.grid}>
              <GridCard
                icon="book"
                color="#006D77"
                bg="#E0FBFC"
                title="පාඩම් සහ ලිපි"
                subtitle="ලිපි සහ පින්තූර"
                onPress={() => setScreen('articles')}
              />
              <GridCard
                icon="heart"
                color="#D32F2F"
                bg="#FFEBEE"
                title="කායික හා මානසික"
                subtitle="බලපෑම් හා විසඳුම්"
                onPress={() => setScreen('effects')}
              />
              <GridCard
                icon="play-circle"
                color="#3D5A80"
                bg="#E8EEF5"
                title="වීඩියෝ පාඩම්"
                subtitle="ඉදිරියේදී එක් කෙරේ"
                onPress={() => setScreen('videos')}
              />
              <GridCard
                icon="help-circle"
                color="#2E7D32"
                bg="#E8F5E9"
                title="නිතර අසන ප්‍රශ්න"
                subtitle="පැහැදිලි පිළිතුරු"
                onPress={() => setScreen('faq')}
              />
              <GridCard
                icon="checkmark-done-circle"
                color="#ED6C02"
                bg="#FFF3E0"
                title="දැනුම මැනීම"
                subtitle="Quiz ප්‍රශ්නාවලිය"
                onPress={() => setScreen('quiz')}
              />
              <GridCard
                icon="call"
                color="#B3261E"
                bg="#FDECEA"
                title="හදිසි උපකාරක"
                subtitle="1938 • 1929 • 1333"
                onPress={() => setScreen('helplines')}
              />
            </View>
          </>
        )}

        {screen === 'articleDetail' && selectedArticle && (
          <View style={styles.card}>
            {(selectedArticle.imageUrl || selectedArticle.image) && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => selectedArticle.imageUrl && openImageViewer(selectedArticle, selectedArticle.imageUrl)}
              >
                <Image
                  source={selectedArticle.imageUrl ? { uri: selectedArticle.imageUrl } : selectedArticle.image}
                  style={styles.articleHeroImg}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            )}
            <Text style={styles.detailTitle}>{selectedArticle.title}</Text>
            <View style={{ gap: 10 }}>
              {selectedArticle.content.split(/(https?:\/\/[^\s]+)/g).map((part, i) => {
                if (!part.startsWith('http')) {
                  return part.trim() ? (
                    <Text key={i} style={styles.detailContent}>
                      {part.trim()}
                    </Text>
                  ) : null;
                }
                const ytMatch = part.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
                if (ytMatch) {
                  const vid = ytMatch[1];
                  const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return (
                    <TouchableOpacity
                      key={i}
                      style={styles.mediaPreviewCard}
                      onPress={() => Linking.openURL(part)}
                    >
                      <Image
                        source={{ uri: `https://img.youtube.com/vi/${vid}/hqdefault.jpg` }}
                        style={styles.ytThumb}
                        resizeMode="cover"
                      />
                      <View style={styles.mediaPreviewFooter}>
                        <Ionicons name="logo-youtube" size={22} color="#FF0000" />
                        <Text style={styles.mediaPreviewText}>YouTube වීඩියෝව නරඹන්න</Text>
                        <Ionicons name="open-outline" size={18} color="#006D77" />
                      </View>
                    </TouchableOpacity>
                  );
                }
                if (/\.(jpeg|jpg|png|webp)(\?.*)?$/i.test(part)) {
                  const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return (
                    <TouchableOpacity key={i} activeOpacity={0.9} onPress={() => openImageViewer(selectedArticle, part)}>
                      <Image
                        source={{ uri: part }}
                        style={styles.articleHeroImg}
                        resizeMode="contain"
                      />
                    </TouchableOpacity>
                  );
                }
                const domain = part.replace(/^https?:\/\//, '').split('/')[0];
                const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

  return (
                  <TouchableOpacity
                    key={i}
                    style={styles.linkPreviewCard}
                    onPress={() => Linking.openURL(part)}
                  >
                    <Ionicons name="globe-outline" size={22} color="#006D77" />
                    <View style={{ flex: 1, marginHorizontal: 10 }}>
                      <Text style={styles.linkPreviewTitle}>වෙබ් පිටුව විවෘත කරන්න</Text>
                      <Text style={styles.metaText} numberOfLines={1}>{domain}</Text>
                    </View>
                    <Ionicons name="open-outline" size={18} color="#006D77" />
                  </TouchableOpacity>
                );
              })}
            </View>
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
            {videos.map((v) => (
              <View key={v.id} style={styles.card}>
                {v.videoUrl ? (
                  <InAppVideoPlayer url={v.videoUrl} />
                ) : (
                  <View style={styles.videoBox}>
                    <Ionicons name="play-circle-outline" size={48} color="#FFFFFFB3" />
                    <Text style={styles.videoHint}>{v.durationHint}</Text>
                  </View>
                )}
                <Text style={styles.badgeText}>{v.category}</Text>
                <Text style={styles.cardTitle}>{v.title}</Text>
                {v.description && <Text style={styles.cardBody}>{v.description}</Text>}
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
                  ඔබේ ලකුණු: {score} / {quizQuestions.length}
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
                  ප්‍රශ්නය {quizIndex + 1} / {quizQuestions.length}
                </Text>
                <Text style={[styles.cardTitle, { marginBottom: 12 }]}>{quizQuestions[quizIndex].question}</Text>
                {(quizQuestions[quizIndex] as any).imageUrl && (
                  <Image
                    source={{ uri: (quizQuestions[quizIndex] as any).imageUrl }}
                    style={styles.articleHeroImg}
                    resizeMode="contain"
                  />
                )}
                {quizQuestions[quizIndex].options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === quizQuestions[quizIndex].correctIndex;
                  let bg = '#F7F9FA';
                  if (selectedOption !== null) {
                    if (isCorrect) bg = '#D4EDDA';
                    else if (isSelected) bg = '#F8D7DA';
                  }
                  const goBack = () => {
    if (screen === 'articleDetail') setScreen('articles');
    else setScreen('home');
  };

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
                      <Text style={styles.cardBody}>පැහැදිලි කිරීම: {quizQuestions[quizIndex].explanation}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={() => {
                        if (quizIndex + 1 < quizQuestions.length) {
                          setQuizIndex((i) => i + 1);
                          setSelectedOption(null);
                        } else {
                          setQuizFinished(true);
                        }
                      }}
                    >
                      <Text style={styles.primaryBtnText}>
                        {quizIndex + 1 < quizQuestions.length ? 'ඊළඟ ප්‍රශ්නය' : 'ප්‍රතිඵල බලන්න'}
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
      )}

      <View style={styles.bottomNav}>
        <NavTab icon="home" label="මුල් පිටුව" active={screen === 'home'} onPress={() => setScreen('home')} />
        <NavTab icon="book" label="ලිපි" active={screen === 'articles' || screen === 'articleDetail'} onPress={() => setScreen('articles')} />
        <NavTab icon="heart" label="බලපෑම්" active={screen === 'effects'} onPress={() => setScreen('effects')} />
        <NavTab icon="checkmark-done-circle" label="Quiz" active={screen === 'quiz'} onPress={() => setScreen('quiz')} />
        <NavTab icon="call" label="උපකාර" active={screen === 'helplines'} danger onPress={() => setScreen('helplines')} />
      </View>

      <Modal visible={pendingSensitiveArticle !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Ionicons name="warning" size={40} color="#ED6C02" style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>18+ අවවාදාත්මක දැන්වීම</Text>
            <Text style={styles.modalText}>
              මෙම ලිපිය වයස අවුරුදු 18ට වැඩි පුද්ගලයින් සඳහා වූ අධ්‍යාපනික අන්තර්ගතයකි. ඉදිරියට යාමට කැමතිද?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#EAECEF' }]}
                onPress={() => setPendingSensitiveArticle(null)}
              >
                <Text style={{ color: '#333', fontWeight: 'bold' }}>ආපසු</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#006D77' }]}
                onPress={() => {
                  const art = pendingSensitiveArticle;
                  setPendingSensitiveArticle(null);
                  if (art) {
                    setSelectedArticle(art);
                    setScreen('articleDetail');
                  }
                }}
              >
                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>කියවන්න</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={viewerImages.length > 0} transparent animationType="fade">
        <View style={styles.viewerOverlay}>
          <TouchableOpacity style={styles.viewerCloseBtn} onPress={() => setViewerImages([])}>
            <Ionicons name="close" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          {viewerImages.length > 0 && (
            <Image
              source={{ uri: viewerImages[viewerIndex] }}
              style={styles.viewerImage}
              resizeMode="contain"
            />
          )}
          {viewerImages.length > 1 && (
            <View style={styles.viewerControls}>
              <TouchableOpacity
                style={[styles.viewerArrowBtn, viewerIndex === 0 && { opacity: 0.35 }]}
                disabled={viewerIndex === 0}
                onPress={() => setViewerIndex((i) => Math.max(0, i - 1))}
              >
                <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.viewerCounter}>
                {viewerIndex + 1} / {viewerImages.length}
              </Text>
              <TouchableOpacity
                style={[styles.viewerArrowBtn, viewerIndex === viewerImages.length - 1 && { opacity: 0.35 }]}
                disabled={viewerIndex === viewerImages.length - 1}
                onPress={() => setViewerIndex((i) => Math.min(viewerImages.length - 1, i + 1))}
              >
                <Ionicons name="chevron-forward" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function ActiveVideoPlayer({ url }: { url: string }) {
  const player = useVideoPlayer(url, (p) => {
    p.loop = false;
    p.play();
  });
  return (
    <VideoView
      style={{ width: '100%', height: '100%' }}
      player={player}
      nativeControls
      allowsFullscreen
      allowsPictureInPicture
    />
  );
}

function InAppVideoPlayer({ url }: { url: string }) {
  const [started, setStarted] = useState(false);
  return (
    <View style={{ width: '100%', height: 210, borderRadius: 10, overflow: 'hidden', backgroundColor: '#1F2429', marginBottom: 10 }}>
      {started ? (
        <ActiveVideoPlayer url={url} />
      ) : (
        <TouchableOpacity
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
          onPress={() => setStarted(true)}
        >
          <Ionicons name="play-circle" size={62} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFFB3', fontSize: 12, marginTop: 6 }}>වීඩියෝව නරඹන්න (Play)</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function GridCard({
  icon,
  color,
  bg,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.gridCard} onPress={onPress}>
      <View style={[styles.gridIconWrap, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={26} color={color} />
      </View>
      <Text style={styles.gridTitle}>{title}</Text>
      <Text style={styles.gridSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

function NavTab({
  icon,
  label,
  active,
  danger,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active: boolean;
  danger?: boolean;
  onPress: () => void;
}) {
  const color = active ? (danger ? '#B3261E' : '#006D77') : '#888888';
  return (
    <TouchableOpacity style={styles.navTab} onPress={onPress}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.navLabel, { color, fontWeight: active ? 'bold' : 'normal' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#006D77',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogoCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#E0FBFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 6,
  },
  splashTitle: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', letterSpacing: 1 },
  splashSubtitle: { fontSize: 15, color: '#E0FBFC', marginTop: 8 },
  container: { flex: 1, backgroundColor: '#F7F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 36) + 10 : 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EAECEF',
  },
  backBtn: { marginRight: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1C1E' },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 24 },
  heroCard: { backgroundColor: '#006D77', borderRadius: 18, padding: 20 },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF22',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 10,
  },
  heroBadgeText: { color: '#E0FBFC', fontSize: 11, fontWeight: 'bold' },
  heroTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 6 },
  heroSubtitle: { fontSize: 13, color: '#E0FBFC', lineHeight: 20 },
  sectionHeading: { fontSize: 16, fontWeight: 'bold', color: '#1A1C1E', marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  gridCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
  },
  gridIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  gridTitle: { fontSize: 15, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 2 },
  gridSubtitle: { fontSize: 12, color: '#666666' },
  card: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 14, elevation: 2 },
  articleThumb: { width: '100%', height: 180, borderRadius: 10, marginVertical: 8, backgroundColor: '#F4F7F8' },
  articleHeroImg: { width: '100%', height: 240, borderRadius: 12, marginBottom: 14, backgroundColor: '#F4F7F8' },
  badgeText: { fontSize: 12, fontWeight: 'bold', color: '#006D77', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 4 },
  cardBody: { fontSize: 14, color: '#333333', lineHeight: 20 },
  metaText: { fontSize: 12, color: '#666666', marginTop: 6 },
  detailTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 12 },
  detailContent: { fontSize: 15, color: '#222222', lineHeight: 24 },
  mediaPreviewCard: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F7F9FA',
    borderWidth: 1,
    borderColor: '#E0E6ED',
    marginVertical: 6,
  },
  ytThumb: { width: '100%', height: 190 },
  mediaPreviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  mediaPreviewText: { flex: 1, fontSize: 14, fontWeight: 'bold', color: '#1A1C1E' },
  linkPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0FBFC',
    padding: 12,
    borderRadius: 12,
    marginVertical: 6,
  },
  linkPreviewTitle: { fontSize: 14, fontWeight: 'bold', color: '#006D77' },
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
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAECEF',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'android' ? 48 : 8,
  },
  navTab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navLabel: { fontSize: 11, marginTop: 2 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 8 },
  modalText: { fontSize: 14, color: '#444444', textAlign: 'center', lineHeight: 20, marginBottom: 18 },
  modalActions: { flexDirection: 'row', gap: 12, width: '100%' },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  viewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewerCloseBtn: {
    position: 'absolute',
    top: 44,
    right: 20,
    zIndex: 10,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 24,
  },
  viewerImage: { width: '100%', height: '75%' },
  viewerControls: {
    position: 'absolute',
    bottom: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  viewerArrowBtn: {
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 28,
  },
  viewerCounter: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
});
