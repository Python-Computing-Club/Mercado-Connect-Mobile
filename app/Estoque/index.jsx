import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import { useMarket } from "../../context/MarketContext";
import {
  atualizarProduto,
  atualizarStatusProduto,
  criarProduto,
  escutarProdutosPorMercado,
  excluirProduto
} from "../../services/firestore/produtos";

import ProdutoCard from "../../components/ProdutoCard";
import ProdutoForm from "../../components/ProdutoForm";

export default function GerenciarEstoqueScreen() {
  const { market, marketId, loading } = useMarket();
  const [produtos, setProdutos] = useState([]);
  const [openForm, setOpenForm] = useState(false);
  const [edit, setEdit] = useState(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("nome");
  const [modoExclusao, setModoExclusao] = useState(false);
  const [selecionados, setSelecionados] = useState([]);

  useEffect(() => {
    if (!loading && marketId) {
      return escutarProdutosPorMercado(marketId, setProdutos);
    }
  }, [marketId, loading]);

  const produtosFiltrados = produtos
    .filter(p =>
      p.nome?.toLowerCase().includes(query.toLowerCase()) ||
      p.categoria?.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === "preco") return Number(a.preco) - Number(b.preco);
      return a.nome.localeCompare(b.nome);
    });

  const handleSalvar = async (dados, imagemFile, toggleDisponivel = false) => {
    try {
      if (toggleDisponivel) {
        await atualizarStatusProduto(dados.id, dados.disponivel);
      } else if (edit) {
        await atualizarProduto(edit.id, dados, imagemFile);
      } else {
        await criarProduto(dados, imagemFile);
      }

      setEdit(null);
      setOpenForm(false);
    } catch (e) {
      Alert.alert("Erro", "Erro ao salvar produto.");
      console.log(e);
    }
  };

  const handleExcluir = async () => {
    if (selecionados.length === 0) {
      setModoExclusao(false);
      return;
    }

    Alert.alert(
      "Excluir produtos",
      `Deseja excluir ${selecionados.length} itens?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              for (const id of selecionados) {
                await excluirProduto(id);
              }
              setSelecionados([]);
              setModoExclusao(false);
            } catch (err) {
              console.log(err);
              Alert.alert("Erro ao excluir produtos.");
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <>
    <Stack.Screen
        options={{
          title: "Estoque",
          headerBackTitle: "Voltar"
        }}
      />
    <View style={{ flex: 1, padding: 20, backgroundColor: "#f6f7f8" }}>
      {/* Pesquisa */}
      <TextInput
        placeholder="Pesquisar por nome ou categoria..."
        value={query}
        onChangeText={setQuery}
        style={{
          backgroundColor: "#eee",
          marginVertical: 10,
          padding: 10,
          borderRadius: 8,
          marginBottom: 20
        }}
      />

      {/* Ações */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
        <TouchableOpacity
          onPress={() => {
            setModoExclusao(false);
            setEdit(null);
            setOpenForm(true);
          }}
          style={{ padding: 10, backgroundColor: "#4caf50", borderRadius: 8 }}
        >
          <Text style={{ color: "#fff" }}>+ Adicionar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            modoExclusao ? handleExcluir() : setModoExclusao(true)
          }
          style={{
            padding: 10,
            backgroundColor: modoExclusao ? "#f44336" : "#ff9800",
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff" }}>
            {modoExclusao
              ? `Excluir (${selecionados.length})`
              : "Modo exclusão"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista */}
      <FlatList
        data={produtosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProdutoCard
            produto={item}
            modoExclusao={modoExclusao}
            isSelected={selecionados.includes(item.id)}
            onSelect={() => {
              setSelecionados((prev) =>
                prev.includes(item.id)
                  ? prev.filter((x) => x !== item.id)
                  : [...prev, item.id]
              );
            }}
            onEdit={() => {
              setEdit(item);
              setOpenForm(true);
            }}
            onToggleDisponivel={() =>
              atualizarStatusProduto(item.id, !item.disponivel)
            }
          />
        )}
      />

      {/* Modal Form */}
      <Modal visible={openForm} animationType="slide">
        <ProdutoForm
          produto={edit}
          onCancel={() => {
            setEdit(null);
            setOpenForm(false);
          }}
          onSubmit={handleSalvar}
        />
      </Modal>
    </View>
    </>
  );
}
