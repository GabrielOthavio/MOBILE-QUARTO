import { useCallback, useState, useLayoutEffect } from 'react';
import { View, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Movimentacao } from '../types';
import { movimentacaoApi } from '../api/api';
import { ListaMovimentacoes } from '../components/ListaMovimentacoes';
import { FormularioMovimentacao } from '../components/FormularioMovimentacao';
import { BotaoSair } from '../components/BotaoSair';

export function MovimentacoesScreen() {
  const navigation = useNavigation();
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({ headerRight: () => <BotaoSair /> });
  }, [navigation]);

  async function carregar() {
    setMovimentacoes(await movimentacaoApi.listar());
  }

  // Recarrega ao entrar na tela para refletir dados alterados em outras telas.
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, []),
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <View>
        <ListaMovimentacoes movimentacoes={movimentacoes} />
        <FormularioMovimentacao onMovimentacaoCriada={carregar} />
      </View>
    </ScrollView>
  );
}
