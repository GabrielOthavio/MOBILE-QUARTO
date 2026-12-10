import { useCallback, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import { Categoria } from '../types';
import { categoriaApi, produtoApi } from '../api/api';

interface Props {
  onProdutoCriado: () => void;
}

export function FormularioProduto({ onProdutoCriado }: Props) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  // Trava síncrona: evita envio duplo em toques rápidos antes do re-render.
  const enviando = useRef(false);

  // Recarrega ao entrar na tela para incluir categorias cadastradas depois.
  useFocusEffect(
    useCallback(() => {
      categoriaApi.listar().then(setCategorias);
    }, []),
  );

  async function handleSubmit() {
    if (enviando.current) return;
    if (!nome.trim() || !preco.trim() || !quantidade.trim() || !categoriaId) {
      setErro('Preencha todos os campos');
      return;
    }

    // Aceita vírgula como separador decimal (ex.: 8,50).
    const precoNumero = Number(preco.trim().replace(',', '.'));
    const quantidadeNumero = Number(quantidade);
    if (!/^\d+([.,]\d{1,2})?$/.test(preco.trim()) || precoNumero <= 0) {
      setErro('Informe um preço válido');
      return;
    }
    if (!/^\d+$/.test(quantidade.trim())) {
      setErro('Informe uma quantidade válida');
      return;
    }

    setErro('');
    enviando.current = true;
    setSalvando(true);
    try {
      await produtoApi.criar({
        nome: nome.trim(),
        preco: precoNumero,
        quantidade: quantidadeNumero,
        categoriaId: Number(categoriaId),
      });
    } catch (err: any) {
      setErro(err.response?.data?.message ?? 'Erro ao cadastrar produto');
      return;
    } finally {
      enviando.current = false;
      setSalvando(false);
    }
    setNome('');
    setPreco('');
    setQuantidade('');
    setCategoriaId('');
    onProdutoCriado();
  }

  return (
    <View style={styles.form}>
      <Text style={styles.titulo}>Novo Produto</Text>
      <TextInput style={styles.input} placeholder="Nome" value={nome} onChangeText={setNome} />
      <TextInput
        style={styles.input}
        placeholder="Preço (ex.: 8,50)"
        value={preco}
        onChangeText={setPreco}
        keyboardType="decimal-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Quantidade inicial"
        value={quantidade}
        onChangeText={setQuantidade}
        keyboardType="number-pad"
      />
      <View style={styles.picker}>
        <Picker selectedValue={categoriaId} onValueChange={(valor) => setCategoriaId(String(valor))}>
          <Picker.Item label="Selecione a categoria" value="" />
          {categorias.map((c) => (
            <Picker.Item key={c.id} label={c.nome} value={String(c.id)} />
          ))}
        </Picker>
      </View>
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
      <TouchableOpacity
        style={[styles.botao, salvando && styles.botaoDesabilitado]}
        onPress={handleSubmit}
        disabled={salvando}
      >
        <Text style={styles.botaoTexto}>{salvando ? 'Salvando...' : 'Salvar'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { marginTop: 16 },
  titulo: { fontWeight: '600', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 8, marginBottom: 8 },
  picker: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, marginBottom: 8 },
  erro: { color: 'red', marginBottom: 8 },
  botao: { backgroundColor: '#2563eb', padding: 10, borderRadius: 6 },
  botaoDesabilitado: { opacity: 0.6 },
  botaoTexto: { color: '#fff', textAlign: 'center', fontWeight: '600' },
});
