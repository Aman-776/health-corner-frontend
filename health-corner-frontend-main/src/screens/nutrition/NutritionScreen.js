import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ChatFab, MockupHeader, SoftCard } from '../../components/MockupPrimitives';
import Icon from '../../components/Icon';
import { COLORS } from '../../utils/colors';
import API from '../../services/api';
import { useFocusEffect } from '@react-navigation/native';

const tabs = ['Home', 'Meals', 'Progress'];

const defaultFoodCards = [
  { _id: '1', name: 'Grilled Salmon Bowl', brand: 'Whole Foods Market', servingSize: '350g', calories: 450, protein: 32, carbs: 45, fats: 18 },
  { _id: '2', name: 'Avocado Toast', brand: 'Homemade', servingSize: '1 serving', calories: 320, protein: 8, carbs: 28, fats: 22 },
  { _id: '3', name: 'Berry Yogurt Parfait', brand: 'Pret A Manger', servingSize: '250g', calories: 240, protein: 15, carbs: 35, fats: 5 },
];

export default function NutritionScreen({ navigation }) {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState('Home');
  const [dailySummary, setDailySummary] = useState(null);
  const [weeklySummary, setWeeklySummary] = useState(null);
  const [waterData, setWaterData] = useState({ glasses: 0, goal: 8 });
  const [foods, setFoods] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDailySummary = async () => {
    try {
      const res = await API.get('/meals/summary/daily');
      setDailySummary(res.data);
    } catch (e) {
      console.log('Daily summary error:', e.message);
    }
  };

  const loadWeeklySummary = async () => {
    try {
      const res = await API.get('/meals/summary/weekly');
      setWeeklySummary(res.data);
    } catch (e) {
      console.log('Weekly summary error:', e.message);
    }
  };

  const loadWater = async () => {
    try {
      const res = await API.get('/water/today');
      setWaterData(res.data);
    } catch (e) {
      console.log('Water error:', e.message);
    }
  };

  const loadFoods = async (query = '') => {
    try {
      const endpoint = query ? `/foods?search=${query}` : '/foods';
      const res = await API.get(endpoint);
      setFoods(res.data && res.data.length ? res.data : defaultFoodCards);
    } catch (e) {
      setFoods(defaultFoodCards);
    }
  };

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    await Promise.all([
      loadDailySummary(),
      loadWeeklySummary(),
      loadWater(),
      loadFoods(searchQuery)
    ]);

    setLoading(false);
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [activeTab])
  );

  const handleRefresh = () => {
    loadData(true);
  };

  const handleAddWater = async () => {
    const nextGlasses = waterData.glasses + 1;
    setWaterData(prev => ({ ...prev, glasses: nextGlasses }));
    try {
      await API.post('/water', { glasses: nextGlasses });
    } catch (e) {
      Alert.alert('Error', 'Failed to update water intake');
      loadWater();
    }
  };

  const submitMealLog = async (food, mealType) => {
    try {
      await API.post('/meals', {
        foodItem: food._id,
        foodName: food.name,
        mealType,
        servings: 1,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats
      });
      Alert.alert('Success', `${food.name} logged under ${mealType}`);
      loadDailySummary();
    } catch (e) {
      Alert.alert('Error', 'Failed to log meal');
    }
  };

  const handleLogFood = (food) => {
    Alert.alert(
      'Log Meal',
      `Add ${food.name} (${food.calories} kcal) to:`,
      [
        { text: 'Breakfast', onPress: () => submitMealLog(food, 'Breakfast') },
        { text: 'Lunch', onPress: () => submitMealLog(food, 'Lunch') },
        { text: 'Dinner', onPress: () => submitMealLog(food, 'Dinner') },
        { text: 'Snack', onPress: () => submitMealLog(food, 'Snack') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const logCustomDirect = async (name, kcal, p, c, f) => {
    try {
      const foodRes = await API.post('/foods', {
        name,
        calories: kcal,
        protein: p,
        carbs: c,
        fats: f,
        servingSize: '1 serving',
        category: 'Other'
      });
      Alert.alert(
        'Log Custom Meal',
        `Log ${name} to:`,
        [
          { text: 'Breakfast', onPress: () => submitMealLog(foodRes.data, 'Breakfast') },
          { text: 'Lunch', onPress: () => submitMealLog(foodRes.data, 'Lunch') },
          { text: 'Dinner', onPress: () => submitMealLog(foodRes.data, 'Dinner') },
          { text: 'Snack', onPress: () => submitMealLog(foodRes.data, 'Snack') },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    } catch (e) {
      Alert.alert('Error', 'Failed to create and log custom food');
    }
  };

  const handleAddCustomMeal = () => {
    Alert.alert(
      'Quick Log Custom Meal',
      'Select a quick custom meal to log:',
      [
        { text: 'Healthy Salad (150 kcal)', onPress: () => logCustomDirect('Healthy Salad', 150, 5, 10, 3) },
        { text: 'Chicken & Rice (500 kcal)', onPress: () => logCustomDirect('Chicken & Rice', 500, 35, 60, 10) },
        { text: 'Protein Shake (200 kcal)', onPress: () => logCustomDirect('Protein Shake', 200, 25, 10, 2) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MockupHeader title={activeTab === 'Meals' ? 'Meals' : 'Nutrition'} navigation={navigation} back={true} right={false} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {activeTab === 'Home' && (
          <HomeTab
            colors={colors}
            dailySummary={dailySummary}
            waterData={waterData}
            handleAddWater={handleAddWater}
          />
        )}
        {activeTab === 'Meals' && (
          <MealsTab
            colors={colors}
            foods={foods}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            handleSearch={loadFoods}
            handleLogFood={handleLogFood}
            handleAddCustomMeal={handleAddCustomMeal}
          />
        )}
        {activeTab === 'Progress' && (
          <ProgressTab
            colors={colors}
            weeklySummary={weeklySummary}
          />
        )}
      </ScrollView>
      <BottomTabs activeTab={activeTab} setActiveTab={setActiveTab} />
      <ChatFab navigation={navigation} bottom={92} />
    </View>
  );
}

function HomeTab({ colors, dailySummary, waterData, handleAddWater }) {
  const totalCals = dailySummary?.totalCalories || 0;
  const calGoal = dailySummary?.calorieGoal || 2000;
  const onTrackMsg = dailySummary?.onTrack ? "You're on track for your daily goals." : "Calorie intake is higher than goal.";

  const mealCards = [
    { title: 'Breakfast', desc: dailySummary?.timeline?.Breakfast?.map(m => m.foodName).join(', ') || 'Tap to log breakfast', kcal: dailySummary?.timeline?.Breakfast?.reduce((s, m) => s + m.calories, 0) || 0, imageTint: '#F3E7CB' },
    { title: 'Lunch', desc: dailySummary?.timeline?.Lunch?.map(m => m.foodName).join(', ') || 'Tap to log lunch', kcal: dailySummary?.timeline?.Lunch?.reduce((s, m) => s + m.calories, 0) || 0, imageTint: '#EDF1F4' },
    { title: 'Dinner', desc: dailySummary?.timeline?.Dinner?.map(m => m.foodName).join(', ') || 'Tap to log dinner', kcal: dailySummary?.timeline?.Dinner?.reduce((s, m) => s + m.calories, 0) || 0, imageTint: '#E8EDF3' },
    { title: 'Snack', desc: dailySummary?.timeline?.Snack?.map(m => m.foodName).join(', ') || 'Tap to log snack', kcal: dailySummary?.timeline?.Snack?.reduce((s, m) => s + m.calories, 0) || 0, imageTint: '#EDF5F3' },
  ];

  return (
    <>
      <SoftCard style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>{dailySummary?.userName || 'Alex'}'s Summary</Text>
        <Text style={styles.summarySubtitle}>{onTrackMsg}</Text>
        <Text style={styles.summaryValue}>{totalCals.toLocaleString()}</Text>
        <Text style={styles.summaryLabel}>KCAL CONSUMED (GOAL: {calGoal})</Text>
      </SoftCard>

      <Text style={styles.pageTitle}>Daily Timeline</Text>
      {mealCards.map(meal => (
        <View key={meal.title} style={styles.timelineCard}>
          <View style={[styles.mealAvatar, { backgroundColor: meal.imageTint }]}>
            <Icon name={meal.title === 'Breakfast' ? 'spa' : 'spa'} size={24} color="#9AA6A8" />
          </View>
          <View style={styles.timelineText}>
            <View style={styles.timelineHead}>
              <Text style={styles.timelineTitle}>{meal.title}</Text>
              <Text style={styles.timelineKcal}>{meal.kcal > 0 ? `${meal.kcal} KCAL` : '-- KCAL'}</Text>
            </View>
            <Text style={styles.timelineDesc} numberOfLines={1}>{meal.desc}</Text>
          </View>
        </View>
      ))}

      <SoftCard style={styles.overviewCard}>
        <Text style={styles.sectionTitle}>Nutrition Overview</Text>
        <Macro
          label="Protein"
          value={`${dailySummary?.macros?.protein?.consumed || 0}g / ${dailySummary?.macros?.protein?.goal || 120}g`}
          width={`${Math.min(((dailySummary?.macros?.protein?.consumed || 0) / (dailySummary?.macros?.protein?.goal || 120)) * 100, 100)}%`}
          color="#0B7D73"
        />
        <Macro
          label="Carbs"
          value={`${dailySummary?.macros?.carbs?.consumed || 0}g / ${dailySummary?.macros?.carbs?.goal || 200}g`}
          width={`${Math.min(((dailySummary?.macros?.carbs?.consumed || 0) / (dailySummary?.macros?.carbs?.goal || 200)) * 100, 100)}%`}
          color="#116F86"
        />
        <Macro
          label="Fat"
          value={`${dailySummary?.macros?.fats?.consumed || 0}g / ${dailySummary?.macros?.fats?.goal || 65}g`}
          width={`${Math.min(((dailySummary?.macros?.fats?.consumed || 0) / (dailySummary?.macros?.fats?.goal || 65)) * 100, 100)}%`}
          color="#666F86"
        />
        <View style={styles.waterRow}>
          <View style={styles.waterLeft}>
            <View style={styles.waterDot}><Icon name="water" size={18} color="#0B7D73" /></View>
            <View>
              <Text style={styles.waterLabel}>Water</Text>
              <Text style={styles.waterSub}>{waterData.glasses} / {waterData.goal} glasses</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.waterAdd} onPress={handleAddWater}>
            <Icon name="plus" size={18} color="#0B7D73" />
          </TouchableOpacity>
        </View>
      </SoftCard>
    </>
  );
}

function MealsTab({ colors, foods, searchQuery, setSearchQuery, handleSearch, handleLogFood, handleAddCustomMeal }) {
  return (
    <>
      <SoftCard style={styles.mealsSearchCard}>
        <View style={styles.mealsSearch}>
          <Icon name="search" size={20} color="#D2D8DD" />
          <TextInput
            placeholder="Search foods or brands..."
            placeholderTextColor="#7D8A93"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => handleSearch(searchQuery)}
            returnKeyType="search"
          />
        </View>
      </SoftCard>
      <View style={styles.chipRow}>
        <Chip active label="Trending" />
        <Chip label="High Protein" />
        <Chip label="Low Carb" />
      </View>
      {foods.map(card => (
        <SoftCard key={card._id} style={styles.foodCard}>
          <View style={styles.foodImageWrap}>
            <View style={styles.foodImage} />
            <View style={styles.foodKcal}><Text style={styles.foodKcalText}>{card.calories} kcal</Text></View>
          </View>
          <Text style={styles.foodTitle}>{card.name}</Text>
          <Text style={styles.foodMeta}>{card.brand || 'Local Database'} • {card.servingSize || '1 serving'}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}><Text style={styles.statValue}>{card.protein}g</Text><Text style={styles.statLabel}>PROTEIN</Text></View>
            <View style={styles.statItem}><Text style={styles.statValue}>{card.carbs}g</Text><Text style={styles.statLabel}>CARBS</Text></View>
            <View style={styles.statItem}><Text style={styles.statValue}>{card.fats}g</Text><Text style={styles.statLabel}>FAT</Text></View>
          </View>
          <TouchableOpacity style={styles.foodAdd} onPress={() => handleLogFood(card)}>
            <Icon name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </SoftCard>
      ))}
      <TouchableOpacity style={styles.addMealButton} onPress={handleAddCustomMeal}>
        <Icon name="plus" size={18} color="#fff" />
        <Text style={styles.addMealText}>Add Custom Meal</Text>
      </TouchableOpacity>
    </>
  );
}

function ProgressTab({ weeklySummary, colors }) {
  if (!weeklySummary) {
    return (
      <SoftCard style={styles.progressCard}>
        <ActivityIndicator size="small" color={colors.primary} />
      </SoftCard>
    );
  }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const maxCal = Math.max(...days.map(d => weeklySummary.caloriesByDay?.[d] || 0), 2000);

  return (
    <>
      <SoftCard style={styles.progressCard}>
        <Text style={styles.sectionTitle}>Weekly Calories</Text>
        <View style={styles.chart}>
          {days.map((day) => {
            const val = weeklySummary.caloriesByDay?.[day] || 0;
            const heightPct = `${Math.min((val / maxCal) * 100, 100)}%`;
            return (
              <View key={day} style={styles.barColumn}>
                <View style={styles.barWrapper}>
                  <View style={[styles.barLight, { height: heightPct, backgroundColor: colors.primary }]} />
                </View>
                <Text style={styles.barLabel}>{day}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.summaryStatsRow}>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatLabel}>AVERAGE DAILY</Text>
            <Text style={[styles.summaryStatValue, { color: colors.text }]}>{weeklySummary.avgDailyCalories} kcal</Text>
          </View>
          <View style={styles.summaryStat}>
            <Text style={styles.summaryStatLabel}>WEEKLY TARGET</Text>
            <Text style={[styles.summaryStatValue, { color: colors.text }]}>{weeklySummary.goalCompletion}%</Text>
          </View>
        </View>
      </SoftCard>

      <SoftCard style={[styles.overviewCard, { marginTop: 16 }]}>
        <Text style={styles.sectionTitle}>Avg Macro Intake</Text>
        <Macro
          label="Protein"
          value={`${weeklySummary.macros?.protein?.consumed || 0}g / ${weeklySummary.macros?.protein?.goal || 120}g`}
          width={`${Math.min(((weeklySummary.macros?.protein?.consumed || 0) / (weeklySummary.macros?.protein?.goal || 120)) * 100, 100)}%`}
          color="#0B7D73"
        />
        <Macro
          label="Carbs"
          value={`${weeklySummary.macros?.carbs?.consumed || 0}g / ${weeklySummary.macros?.carbs?.goal || 200}g`}
          width={`${Math.min(((weeklySummary.macros?.carbs?.consumed || 0) / (weeklySummary.macros?.carbs?.goal || 200)) * 100, 100)}%`}
          color="#116F86"
        />
        <Macro
          label="Fat"
          value={`${weeklySummary.macros?.fats?.consumed || 0}g / ${weeklySummary.macros?.fats?.goal || 65}g`}
          width={`${Math.min(((weeklySummary.macros?.fats?.consumed || 0) / (weeklySummary.macros?.fats?.goal || 65)) * 100, 100)}%`}
          color="#666F86"
        />
      </SoftCard>
    </>
  );
}

function BottomTabs({ activeTab, setActiveTab }) {
  return (
    <View style={styles.bottomTabs}>
      {tabs.map(tab => (
        <TouchableOpacity key={tab} style={[styles.bottomTab, activeTab === tab && styles.bottomTabActive]} onPress={() => setActiveTab(tab)}>
          <Icon name={tab === 'Home' ? 'home' : tab === 'Meals' ? 'spa' : 'spa'} size={20} color={activeTab === tab ? '#fff' : '#49565E'} />
          <Text style={[styles.bottomText, activeTab === tab && styles.bottomTextActive]}>{tab}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function Chip({ label, active }) {
  return <View style={[styles.chip, active && styles.chipActive]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text></View>;
}

function Macro({ label, value, width, color }) {
  return (
    <View style={styles.macro}>
      <View style={styles.macroRow}>
        <Text style={styles.macroLabel}>{label}</Text>
        <Text style={styles.macroValue}>{value}</Text>
      </View>
      <View style={styles.macroTrack}><View style={[styles.macroFill, { width, backgroundColor: color }]} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 130 },
  summaryCard: { padding: 28, borderRadius: 38, minHeight: 220, justifyContent: 'center', marginBottom: 20 },
  summaryTitle: { fontSize: 36, lineHeight: 38, fontWeight: '900', color: COLORS.text },
  summarySubtitle: { fontSize: 17, color: '#4F5E66', marginTop: 12, marginBottom: 8, lineHeight: 22 },
  summaryValue: { fontSize: 54, fontWeight: '900', color: '#0B7D73', marginTop: 8 },
  summaryLabel: { fontSize: 12, color: '#5A6670', fontWeight: '800', letterSpacing: 1 },
  overviewCard: { padding: 24, borderRadius: 34, marginTop: 18 },
  waterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  waterLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  waterDot: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#BDEBF2', alignItems: 'center', justifyContent: 'center' },
  waterLabel: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  waterSub: { fontSize: 14, color: '#69757D' },
  waterAdd: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  macro: { marginBottom: 14 },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  macroLabel: { fontSize: 15, color: '#5E6870', fontWeight: '700' },
  macroValue: { fontSize: 15, color: '#0B7D73', fontWeight: '800' },
  macroTrack: { height: 6, backgroundColor: '#EBF1F0', borderRadius: 3, overflow: 'hidden' },
  macroFill: { height: '100%', borderRadius: 3 },
  pageTitle: { fontSize: 28, fontWeight: '900', color: COLORS.text, marginBottom: 14 },
  timelineCard: { minHeight: 80, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.92)', flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 14 },
  mealAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  timelineText: { flex: 1 },
  timelineHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timelineTitle: { fontSize: 16, fontWeight: '900', color: COLORS.text },
  timelineKcal: { fontSize: 13, color: '#0B7D73', fontWeight: '900' },
  timelineDesc: { fontSize: 14, color: '#66757D', marginTop: 4 },
  mealsSearchCard: { padding: 18, borderRadius: 34, marginBottom: 16 },
  mealsSearch: { height: 56, borderRadius: 28, backgroundColor: '#F7FAFB', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 12 },
  searchInput: { flex: 1, fontSize: 16, color: COLORS.text },
  chipRow: { flexDirection: 'row', gap: 12, marginBottom: 22 },
  chip: { height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.74)', paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  chipActive: { backgroundColor: '#0B7D73' },
  chipText: { fontSize: 14, color: '#48565E', fontWeight: '700' },
  chipTextActive: { color: '#fff' },
  foodCard: { padding: 16, borderRadius: 30, marginBottom: 16 },
  foodImageWrap: { height: 140, borderRadius: 24, overflow: 'hidden', backgroundColor: '#D7EFF0', marginBottom: 14, position: 'relative' },
  foodImage: { flex: 1, backgroundColor: '#B9DDE0' },
  foodKcal: { position: 'absolute', right: 14, top: 12, backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 14 },
  foodKcalText: { fontSize: 13, fontWeight: '800', color: '#0B7D73' },
  foodTitle: { fontSize: 24, fontWeight: '900', color: COLORS.text, marginBottom: 6 },
  foodMeta: { fontSize: 15, color: '#65727A', marginBottom: 12 },
  statsRow: { flexDirection: 'row', gap: 14, marginBottom: 4 },
  statItem: { width: 56, alignItems: 'center' },
  statValue: { fontSize: 15, fontWeight: '900', color: '#0B7D73' },
  statLabel: { fontSize: 10, color: '#76838A', letterSpacing: 0.5 },
  foodAdd: { position: 'absolute', right: 18, bottom: 18, width: 44, height: 44, borderRadius: 22, backgroundColor: '#0B7D73', alignItems: 'center', justifyContent: 'center' },
  addMealButton: { position: 'absolute', right: 24, bottom: 94, height: 44, borderRadius: 22, backgroundColor: '#0B7D73', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  addMealText: { color: '#fff', fontWeight: '800' },
  progressCard: { padding: 24, borderRadius: 34 },
  chart: { height: 130, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 16, marginBottom: 16 },
  barColumn: { alignItems: 'center', justifyContent: 'flex-end', flex: 1 },
  barWrapper: { width: 18, height: 100, backgroundColor: '#E4ECEA', borderRadius: 9, justifyContent: 'flex-end', overflow: 'hidden' },
  barLight: { width: '100%', borderRadius: 9 },
  barLabel: { marginTop: 8, fontSize: 11, color: '#718096', fontWeight: '700' },
  summaryStatsRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#E4ECEA', paddingTop: 16 },
  summaryStat: { flex: 1 },
  summaryStatLabel: { fontSize: 11, color: '#718096', fontWeight: '800' },
  summaryStatValue: { fontSize: 20, fontWeight: '900', marginTop: 4 },
  bottomTabs: { position: 'absolute', left: 28, right: 28, bottom: 18, height: 66, borderRadius: 33, backgroundColor: 'rgba(255,255,255,0.94)', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 12, shadowColor: '#5AA9B4', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.16, shadowRadius: 18, elevation: 10 },
  bottomTab: { alignItems: 'center', justifyContent: 'center', width: 88, height: 52, borderRadius: 26 },
  bottomTabActive: { backgroundColor: '#15C9B8' },
  bottomText: { fontSize: 12, color: '#59666E', marginTop: 4, fontWeight: '700' },
  bottomTextActive: { color: '#fff' },
});
