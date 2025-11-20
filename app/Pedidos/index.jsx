import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { atualizarPedido, listarPedidos } from "../../services/firestore/pedidos";
export default function Pedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPedidos = async () => {
      try {
        setLoading(true);
        const dados = await listarPedidos();
        setPedidos(dados || []);
      } catch (error) {
        console.error("Erro ao buscar pedidos:", error);
        setPedidos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPedidos();
  }, []);

  const handleAceitar = async (pedido) => {
    try {
      await atualizarPedido(pedido.id, { status: "Confirmado" });
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedido.id ? { ...p, status: "Confirmado" } : p))
      );
      Alert.alert("Sucesso", "Pedido aceito com sucesso!");
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível aceitar o pedido.");
    }
  };

  const handleRecusar = async (pedido) => {
    try {
      await atualizarPedido(pedido.id, { status: "Pedido finalizado" });
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedido.id ? { ...p, status: "Pedido finalizado" } : p))
      );
      Alert.alert("Sucesso", "Pedido recusado.");
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível recusar o pedido.");
    }
  };

  const handleMontar = async (pedido) => {
    try {
      await atualizarPedido(pedido.id, { status: "Loja está montando seu pedido" });
      setPedidos((prev) =>
        prev.map((p) => (p.id === pedido.id ? { ...p, status: "Loja está montando seu pedido" } : p))
      );
      Alert.alert("Sucesso", "Status atualizado para 'Loja está montando seu pedido'.");
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Não foi possível atualizar o pedido.");
    }
  };

  const renderAcoes = (pedido) => {
    switch (pedido.status) {
      case "Aguardando confirmação":
      case "Aguardando confirmação da loja":
        return (
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
            <TouchableOpacity style={[styles.button, { backgroundColor: "#4caf50" }]} onPress={() => handleAceitar(pedido)}>
              <Text style={styles.buttonText}>Aceitar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, { backgroundColor: "#f44336" }]} onPress={() => handleRecusar(pedido)}>
              <Text style={styles.buttonText}>Recusar</Text>
            </TouchableOpacity>
          </View>
        );

      case "Confirmado":
        return (
          <TouchableOpacity style={styles.button} onPress={() => handleMontar(pedido)}>
            <Text style={styles.buttonText}>Montar Pedido</Text>
          </TouchableOpacity>
        );

      case "Loja está montando seu pedido":
        return (
          <Text style={{ fontStyle: "italic", color: "#555", marginTop: 8 }}>
            Acesse a plataforma online para enviar o pedido para entrega!
          </Text>
        );

      case "Pedido finalizado":
        return (
          <TouchableOpacity style={[styles.button, styles.buttonDisabled]} disabled>
            <Text style={styles.buttonText}>Acompanhamento indisponível</Text>
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  const renderPedido = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.idText}>ID: {item.id}</Text>
      <Text style={styles.statusText}>Status: {item.status}</Text>
      <Text style={styles.valorText}>
        Valor Total: R${" "}
        {typeof item.valor_total === "number" ? item.valor_total.toFixed(2) : item.valor_total}
      </Text>

      {renderAcoes(item)}
    </View>
  );

  return (
    <>
    <Stack.Screen
        options={{
          title: "Estoque",
          headerBackTitle: "Voltar"
        }}
      />
      <View style={styles.container}>
      <Text style={styles.title}>Meus Pedidos</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4caf50" />
      ) : pedidos.length === 0 ? (
        <Text style={styles.emptyText}>Nenhum pedido encontrado.</Text>
      ) : (
        <FlatList
          data={pedidos}
          keyExtractor={(item) => item.id}
          renderItem={renderPedido}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 16 },
  card: { backgroundColor: "#f8f8f8", padding: 16, borderRadius: 8, marginBottom: 12 },
  idText: { fontSize: 16, fontWeight: "bold" },
  statusText: { fontSize: 14, marginTop: 4 },
  valorText: { fontSize: 14, marginTop: 4, marginBottom: 8 },
  button: {
    backgroundColor: "#4caf50",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonDisabled: { backgroundColor: "#ccc" },
  buttonText: { color: "#fff", fontWeight: "bold" },
  emptyText: { textAlign: "center", marginTop: 20, fontStyle: "italic" },
});
