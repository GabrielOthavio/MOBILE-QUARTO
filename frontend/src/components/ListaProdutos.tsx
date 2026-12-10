import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Produto } from '../types';

interface Props {
  produtos: Produto[];
}

function formatarPreco(valor: number) {
  return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

export function ListaProdutos({ produtos }: Props) {
  return (
    <View style={styles.tabela}>
      <View style={[styles.linha, styles.cabecalho]}>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 0.5 }]}>ID</Text>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 2 }]}>Nome</Text>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 1.5 }]}>Categoria</Text>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 1.2 }]}>Preço</Text>
        <Text style={[styles.celula, styles.celulaCabecalho]}>Qtd.</Text>
      </View>
      <FlatList
        data={produtos}
        keyExtractor={(p) => String(p.id)}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhum produto cadastrado.</Text>}
        renderItem={({ item }) => (
          <View style={styles.linha}>
            <Text style={[styles.celula, { flex: 0.5 }]}>{item.id}</Text>
            <Text style={[styles.celula, { flex: 2 }]}>{item.nome}</Text>
            <Text style={[styles.celula, { flex: 1.5 }]}>{item.categoria.nome}</Text>
            <Text style={[styles.celula, { flex: 1.2 }]}>{formatarPreco(item.preco)}</Text>
            <Text style={styles.celula}>{item.quantidade}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabela: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6 },
  linha: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', padding: 8 },
  cabecalho: { backgroundColor: '#f5f5f5' },
  celula: { flex: 1 },
  celulaCabecalho: { fontWeight: '600' },
  vazio: { padding: 12, color: '#666', textAlign: 'center' },
});
