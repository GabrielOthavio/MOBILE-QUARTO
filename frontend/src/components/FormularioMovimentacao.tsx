import { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { Produto, TipoMovimentacao } from '../types';
import { movimentacaoApi, produtoApi } from '../api/api';

interface Props {
  onMovimentacaoCriada: () => void;
}

export function FormularioMovimentacao({ onMovimentacaoCriada }: Props) {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [produtoId, setProdutoId] = useState('');
  const [tipo, setTipo] = useState<TipoMovimentacao | ''>('');
  const [quantidade, setQuantidade] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  // Trava síncrona: evita envio duplo em toques rápidos antes do re-render.
  const enviando = useRef(false);

  async function carregarProdutos() {
    setProdutos(await produtoApi.listar());
  }

  // Recarrega ao entrar na tela para incluir produtos novos e o estoque atual.
  useFocusEffect(
    useCallback(() => {
      carregarProdutos();
    }, []),
  );

  async function handleSubmit() {
    if (enviando.current) return;
    if (!produtoId || !tipo || !quantidade.trim()) {
      setErro('Preencha todos os campos');
      return;
    }

    const quantidadeNumero = Number(quantidade);
    if (!/^\d+$/.test(quantidade.trim()) || quantidadeNumero <= 0) {
      setErro('Informe uma quantidade válida');
      return;
    }

    setErro('');
    enviando.current = true;
    setSalvando(true);
    try {
      await movimentacaoApi.criar({
        produtoId: Number(produtoId),
        tipo,
        quantidade: quantidadeNumero,
      });
    } catch (err: any) {
      setErro(err.response?.data?.message ?? 'Erro ao registrar movimentação');
      return;
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
    setProdutoId('');
    setTipo('');
    setQuantidade('');
    // Recarrega para mostrar o estoque atualizado no seletor.
    carregarProdutos();
    onMovimentacaoCriada();
  }

  return (
    <View style={styles.form}>
      <Text style={styles.titulo}>Nova Movimentação</Text>
      <View style={styles.picker}>
        <Picker selectedValue={produtoId} onValueChange={(valor) => setProdutoId(String(valor))}>
          <Picker.Item label="Selecione o produto" value="" />
          {produtos.map((p) => (
            <Picker.Item
              key={p.id}
              label={`${p.nome} (estoque: ${p.quantidade})`}
              value={String(p.id)}
            />
          ))}
        </Picker>
      </View>

      <View style={styles.linhaTipo}>
        <TouchableOpacity
          style={[styles.opcaoTipo, tipo === 'ENTRADA' && styles.opcaoEntrada]}
          onPress={() => setTipo('ENTRADA')}
        >
          <Text style={[styles.opcaoTexto, tipo === 'ENTRADA' && styles.opcaoTextoAtivo]}>
            Entrada
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.opcaoTipo, tipo === 'SAIDA' && styles.opcaoSaida]}
          onPress={() => setTipo('SAIDA')}
        >
          <Text style={[styles.opcaoTexto, tipo === 'SAIDA' && styles.opcaoTextoAtivo]}>
            Saída
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Quantidade"
        value={quantidade}
        onChangeText={setQuantidade}
        keyboardType="number-pad"
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
      <TouchableOpacity
        style={[styles.botao, salvando && styles.botaoDesabilitado]}
        onPress={handleSubmit}
        disabled={salvando}
      >
        <Text style={styles.botaoTexto}>{salvando ? 'Registrando...' : 'Registrar'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { marginTop: 16 },
  titulo: { fontWeight: '600', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, marginBottom: 8 },
  picker: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, marginBottom: 8 },
  linhaTipo: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  opcaoTipo: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
  },
  opcaoEntrada: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  opcaoSaida: { backgroundColor: '#dc2626', borderColor: '#dc2626' },
  opcaoTexto: { textAlign: 'center', fontWeight: '600', color: '#333' },
  opcaoTextoAtivo: { color: '#fff' },
  erro: { color: 'red', marginBottom: 8 },
  botao: { backgroundColor: '#2563eb', padding: 10, borderRadius: 6 },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { color: '#fff', textAlign: 'center', fontWeight: '600' },
});
