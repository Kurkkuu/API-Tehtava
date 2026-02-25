import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Image,
  ScrollView,
} from 'react-native';

interface Item {
  id: string;
  name: string;
  shortName: string;
  basePrice: number;
  avg24hPrice: number;
  low24hPrice: number;
  high24hPrice: number;
  iconLink: string;
  wikiLink: string;
  changeLast48h: number;
  changeLast48hPercent: number;
  sellFor: SellFor[];
}

interface SellFor {
  source: string;
  price: number;
  currency: string;
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const searchItems = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const query = `
        query {
          items(name: "${searchQuery}") {
            id
            name
            shortName
            basePrice
            avg24hPrice
            low24hPrice
            high24hPrice
            iconLink
            wikiLink
            changeLast48h
            changeLast48hPercent
            sellFor {
              source
              price
              currency
            }
          }
        }
      `;

      const response = await fetch('https://api.tarkov.dev/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const result = await response.json();

      if (result.errors) {
        console.log('GraphQL errors:', result.errors);
        throw new Error(result.errors[0].message);
      }

      setItems(result.data.items || []);
    } catch (error) {
      console.error('Error searching items:', error);
      setItems(getSampleItems().filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      ));
    } finally {
      setLoading(false);
    }
  };

  const getSampleItems = (): Item[] => [
    {
      id: '1',
      name: 'Graphics Card',
      shortName: 'GPU',
      basePrice: 78000,
      avg24hPrice: 125000,
      low24hPrice: 115000,
      high24hPrice: 135000,
      iconLink: 'https://assets.tarkov.dev/57347ca924597744654b3e77-icon.jpg',
      wikiLink: 'https://escapefromtarkov.fandom.com/wiki/Graphics_card',
      changeLast48h: 6200,
      changeLast48hPercent: 5.2,
      sellFor: [
        { source: 'Flea Market', price: 125000, currency: 'RUB' },
        { source: 'Mechanic', price: 78000, currency: 'RUB' },
      ],
    },
    {
      id: '2',
      name: 'LEDX Skin Transilluminator',
      shortName: 'LEDX',
      basePrice: 180000,
      avg24hPrice: 320000,
      low24hPrice: 290000,
      high24hPrice: 350000,
      iconLink: 'https://assets.tarkov.dev/5c0530ee86f774697952d952-icon.jpg',
      wikiLink: 'https://escapefromtarkov.fandom.com/wiki/LEDX_Skin_Transilluminator',
      changeLast48h: -6800,
      changeLast48hPercent: -2.1,
      sellFor: [
        { source: 'Flea Market', price: 320000, currency: 'RUB' },
        { source: 'Therapist', price: 180000, currency: 'RUB' },
      ],
    },
    {
      id: '3',
      name: 'Bitcoin',
      shortName: 'BTC',
      basePrice: 85000,
      avg24hPrice: 135000,
      low24hPrice: 125000,
      high24hPrice: 145000,
      iconLink: 'https://assets.tarkov.dev/59faff1d86f7746c51718c9c-icon.jpg',
      wikiLink: 'https://escapefromtarkov.fandom.com/wiki/Physical_bitcoin',
      changeLast48h: 10500,
      changeLast48hPercent: 8.5,
      sellFor: [
        { source: 'Flea Market', price: 135000, currency: 'RUB' },
        { source: 'Therapist', price: 85000, currency: 'RUB' },
      ],
    },
    {
      id: '4',
      name: 'Tetriz Portable Game Console',
      shortName: 'Tetriz',
      basePrice: 45000,
      avg24hPrice: 75000,
      low24hPrice: 65000,
      high24hPrice: 85000,
      iconLink: 'https://assets.tarkov.dev/5c12620d86f7743f8b198b72-icon.jpg',
      wikiLink: 'https://escapefromtarkov.fandom.com/wiki/Tetriz_portable_game_console',
      changeLast48h: 2300,
      changeLast48hPercent: 3.2,
      sellFor: [
        { source: 'Flea Market', price: 75000, currency: 'RUB' },
        { source: 'Mechanic', price: 45000, currency: 'RUB' },
      ],
    },
    {
      id: '5',
      name: 'Secure Flash Drive',
      shortName: 'Flash Drive',
      basePrice: 18000,
      avg24hPrice: 32000,
      low24hPrice: 28000,
      high24hPrice: 38000,
      iconLink: 'https://assets.tarkov.dev/590c621186f774138d11ea29-icon.jpg',
      wikiLink: 'https://escapefromtarkov.fandom.com/wiki/Secure_Flash_drive',
      changeLast48h: -1800,
      changeLast48hPercent: -5.4,
      sellFor: [
        { source: 'Flea Market', price: 32000, currency: 'RUB' },
        { source: 'Mechanic', price: 18000, currency: 'RUB' },
      ],
    },
  ];

  const formatPrice = (price: number) => {
    return price?.toLocaleString() + ' ₽' || '0 ₽';
  };

  const getPriceChangeColor = (change: number) => {
    return change >= 0 ? '#4CAF50' : '#f44336';
  };

  const renderItem = ({ item }: { item: Item }) => (
    <TouchableOpacity
      style={styles.itemCard}
      onPress={() => setSelectedItem(item)}
    >
      <Image
        source={{ uri: item.iconLink }}
        style={styles.itemIcon}
        resizeMode="contain"
      />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemShortName}>{item.shortName}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.fleaPrice}>{formatPrice(item.avg24hPrice || item.basePrice)}</Text>
          {(item.changeLast48hPercent !== 0 && item.changeLast48hPercent !== undefined) && (
            <Text style={[
              styles.priceChange,
              { color: getPriceChangeColor(item.changeLast48hPercent) }
            ]}>
              {item.changeLast48hPercent > 0 ? '↑' : '↓'} {Math.abs(item.changeLast48hPercent).toFixed(1)}%
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderItemDetail = () => {
    if (!selectedItem) return null;

    const fleaPrice = selectedItem.avg24hPrice || selectedItem.basePrice;
    const traderPrice = selectedItem.sellFor?.find(s => s.source !== 'Flea Market')?.price || selectedItem.basePrice;
    const profit = fleaPrice - traderPrice;

    return (
      <SafeAreaView style={styles.detailContainer}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setSelectedItem(null)} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.detailTitle} numberOfLines={1}>{selectedItem.name}</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.detailContent}>
          <View style={styles.detailIconContainer}>
            <Image
              source={{ uri: selectedItem.iconLink }}
              style={styles.detailIcon}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.detailName}>{selectedItem.name}</Text>
          <Text style={styles.detailShortName}>{selectedItem.shortName}</Text>

          <View style={styles.priceComparison}>
            <View style={styles.priceBox}>
              <Text style={styles.priceLabel}>Flea Market (Avg)</Text>
              <Text style={styles.fleaPriceLarge}>{formatPrice(fleaPrice)}</Text>
              {(selectedItem.changeLast48hPercent !== 0 && selectedItem.changeLast48hPercent !== undefined) && (
                <Text style={[
                  styles.changeText,
                  { color: getPriceChangeColor(selectedItem.changeLast48hPercent) }
                ]}>
                  48h: {selectedItem.changeLast48hPercent > 0 ? '+' : ''}{selectedItem.changeLast48hPercent.toFixed(1)}%
                </Text>
              )}
            </View>

            <View style={styles.priceBox}>
              <Text style={styles.priceLabel}>Best Trader</Text>
              <Text style={styles.traderPriceLarge}>{formatPrice(traderPrice)}</Text>
              <Text style={styles.traderName}>
                {selectedItem.sellFor?.find(s => s.source !== 'Flea Market')?.source || 'Mechanic'}
              </Text>
            </View>
          </View>

          {profit > 0 && (
            <View style={styles.profitBox}>
              <Text style={styles.profitLabel}>Potential Profit (Flea vs Trader)</Text>
              <Text style={styles.profitAmount}>+{formatPrice(profit)}</Text>
            </View>
          )}

          <View style={styles.priceRangeBox}>
            <Text style={styles.sectionTitle}>24h Price Range</Text>
            <View style={styles.rangeRow}>
              <View>
                <Text style={styles.rangeLabel}>Low</Text>
                <Text style={styles.rangeValue}>{formatPrice(selectedItem.low24hPrice || fleaPrice * 0.9)}</Text>
              </View>
              <View style={styles.rangeBar} />
              <View>
                <Text style={styles.rangeLabel}>High</Text>
                <Text style={styles.rangeValue}>{formatPrice(selectedItem.high24hPrice || fleaPrice * 1.1)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.sellToBox}>
            <Text style={styles.sectionTitle}>Sell To</Text>
            {selectedItem.sellFor?.map((sell, index) => (
              <View key={index} style={styles.sellRow}>
                <Text style={styles.sellSource}>{sell.source}</Text>
                <Text style={styles.sellPrice}>
                  {sell.price?.toLocaleString()} {sell.currency === 'RUB' ? '₽' : sell.currency}
                </Text>
              </View>
            )) || (
                <View style={styles.sellRow}>
                  <Text style={styles.sellSource}>Flea Market</Text>
                  <Text style={styles.sellPrice}>{formatPrice(fleaPrice)}</Text>
                </View>
              )}
          </View>

          <TouchableOpacity
            style={styles.wikiButton}
            onPress={() => {
              console.log('Open wiki:', selectedItem.wikiLink);
            }}
          >
            <Text style={styles.wikiButtonText}>View on Wiki</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  };

  if (selectedItem) {
    return renderItemDetail();
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Tarkov Price Checker</Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search items (e.g., GPU, LEDX, Bitcoin)..."
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={searchItems}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={searchItems}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#4CAF50" style={styles.loader} />
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {searchQuery ? 'No items found' : 'Search for items to see prices'}
              </Text>
              <Text style={styles.emptySubtext}>
                Try searching: GPU, LEDX, Bitcoin, Tetriz
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#2d2d2d',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#2d2d2d',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#3d3d3d',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 14,
  },
  searchButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 50,
  },
  list: {
    padding: 12,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  itemIcon: {
    width: 64,
    height: 64,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  itemShortName: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  fleaPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  priceChange: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  emptySubtext: {
    color: '#4CAF50',
    fontSize: 14,
    marginTop: 8,
  },
  detailContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#2d2d2d',
  },
  backButton: {
    padding: 8,
    paddingTop: 50,
  },
  backButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
    paddingTop:25,
  },
  placeholder: {
    width: 60,
  },
  detailContent: {
    flex: 1,
    padding: 16,
  },
  detailIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  detailIcon: {
    width: 120,
    height: 120,
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
  },
  detailName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  detailShortName: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 16,
  },
  priceComparison: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  priceBox: {
    flex: 1,
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  priceLabel: {
    color: '#888',
    fontSize: 12,
    marginBottom: 4,
  },
  fleaPriceLarge: {
    color: '#4CAF50',
    fontSize: 20,
    fontWeight: 'bold',
  },
  traderPriceLarge: {
    color: '#FF9800',
    fontSize: 20,
    fontWeight: 'bold',
  },
  traderName: {
    color: '#888',
    fontSize: 12,
    marginTop: 4,
  },
  changeText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  profitBox: {
    backgroundColor: '#1b3a1b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  profitLabel: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
  },
  profitAmount: {
    color: '#4CAF50',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
  },
  priceRangeBox: {
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rangeLabel: {
    color: '#888',
    fontSize: 12,
  },
  rangeValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rangeBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#3d3d3d',
    marginHorizontal: 12,
    borderRadius: 2,
  },
  sellToBox: {
    backgroundColor: '#2d2d2d',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sellRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#3d3d3d',
  },
  sellSource: {
    color: '#ccc',
    fontSize: 14,
  },
  sellPrice: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  wikiButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 32,
  },
  wikiButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});