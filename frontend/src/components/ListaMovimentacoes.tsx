import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Movimentacao } from '../types';

interface Props {
  movimentacoes: Movimentacao[];
}

function formatarDataHora(iso: string) {
  const data = new Date(iso);
  const dois = (n: number) => String(n).padStart(2, '0');
  return (
    `${dois(data.getDate())}/${dois(data.getMonth() + 1)}/${data.getFullYear()} ` +
    `${dois(data.getHours())}:${dois(data.getMinutes())}`
  );
}

export function ListaMovimentacoes({ movimentacoes }: Props) {
  return (
    <View style={styles.tabela}>
      <View style={[styles.linha, styles.cabecalho]}>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 1.8 }]}>Data/Hora</Text>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 2 }]}>Produto</Text>
        <Text style={[styles.celula, styles.celulaCabecalho, { flex: 1.2 }]}>Tipo</Text>
        <Text style={[styles.celula, styles.celulaCabecalho]}>Qtd.</Text>
      </View>
      <FlatList
        data={movimentacoes}
        keyExtractor={(m) => String(m.id)}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhuma movimentação registrada.</Text>}
        renderItem={({ item }) => {
          const entrada = item.tipo === 'ENTRADA';
          return (
            <View style={styles.linha}>
              <Text style={[styles.celula, { flex: 1.8 }]}>{formatarDataHora(item.criadoEm)}</Text>
              <Text style={[styles.celula, { flex: 2 }]}>{item.produto.nome}</Text>
              <View style={[styles.celula, { flex: 1.2 }]}>
                <Text style={[styles.tipo, entrada ? styles.entrada : styles.saida]}>
                  {entrada ? 'Entrada' : 'Saída'}
                </Text>
              </View>
              <Text style={[styles.celula, entrada ? styles.textoEntrada : styles.textoSaida]}>
                {entrada ? '+' : '-'}
                {item.quantidade}
              </Text>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabela: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6 },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    padding: 8,
  },
  cabecalho: { backgroundColor: '#f5f5f5' },
  celula: { flex: 1 },
  celulaCabecalho: { fontWeight: '600' },
  vazio: { padding: 12, color: '#666', textAlign: 'center' },
  tipo: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 12,
    fontWeight: '600',
    overflow: 'hidden',
  },
  entrada: { backgroundColor: '#dcfce7', color: '#166534' },
  saida: { backgroundColor: '#fee2e2', color: '#991b1b' },
  textoEntrada: { color: '#166534', fontWeight: '600' },
  textoSaida: { color: '#991b1b', fontWeight: '600' },
});
