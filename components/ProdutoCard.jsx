import { Image, Text, TouchableOpacity, View } from "react-native";

export default function ProdutoCard({
  produto,
  modoExclusao,
  isSelected,
  onSelect,
  onEdit,
  onToggleDisponivel,
}) {
  const {
    nome,
    categoria,
    preco,
    desconto,
    preco_final,
    imagemUrl,
    marca,
    disponivel,
  } = produto;

  const precoBase = Number(preco).toFixed(2);
  const precoComDesc =
    desconto > 0
      ? Number(preco * (1 - desconto / 100)).toFixed(2)
      : null;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => {
        if (modoExclusao) onSelect();
        else onEdit();
      }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: isSelected ? "#c8e6c9" : "#fff",
        padding: 12,
        borderRadius: 10,
        marginVertical: 6,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      {/* Imagem */}
      <Image
        source={
          imagemUrl
            ? { uri: imagemUrl }
            : require("../assets/sem-foto.jpg") // coloque uma imagem default no projeto
        }
        style={{
          width: 60,
          height: 60,
          borderRadius: 8,
          marginRight: 12,
          backgroundColor: "#eee",
        }}
      />

      {/* Infos */}
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: "bold" }}>{nome}</Text>

        {marca ? (
          <Text style={{ fontSize: 14, color: "#666" }}>Marca: {marca}</Text>
        ) : null}

        <Text style={{ fontSize: 14, color: "#666" }}>
          Categoria: {categoria}
        </Text>

        {/* Preço */}
        {desconto > 0 ? (
          <View>
            <Text style={{ fontSize: 14, color: "#999", textDecorationLine: "line-through" }}>
              R$ {precoBase}
            </Text>
            <Text style={{ fontSize: 16, fontWeight: "bold", color: "#4caf50" }}>
              R$ {precoComDesc}
            </Text>
          </View>
        ) : (
          <Text style={{ fontSize: 16, fontWeight: "bold" }}>
            R$ {precoBase}
          </Text>
        )}

        <Text
          style={{
            marginTop: 4,
            color: disponivel ? "#4caf50" : "#f44336",
            fontWeight: "bold",
          }}
        >
          {disponivel ? "Disponível" : "Indisponível"}
        </Text>
      </View>

      {/* Botão Toggle Disponível */}
      {!modoExclusao && (
        <TouchableOpacity
          onPress={onToggleDisponivel}
          style={{
            padding: 8,
            backgroundColor: disponivel ? "#f44336" : "#4caf50",
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff" }}>
            {disponivel ? "Desativar" : "Ativar"}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}
