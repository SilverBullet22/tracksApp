import { Colors } from '@/constants/colors'
import { Search } from 'lucide-react-native'
import React from 'react'
import { TextInput, View } from 'react-native'

const Input = ({ styles, searchQuery, setSearchQuery}:any) => {
  return (
        <View style={styles.searchBox}>
          <Search size={20} style={{marginRight:4}} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن حمولة..."
            value={searchQuery}
            onChangeText={(text)=>setSearchQuery(text)}
            textAlign="right"
            autoFocus
          />
        </View>
  )
}

export default Input