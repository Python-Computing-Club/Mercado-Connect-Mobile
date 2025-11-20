import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useMarket } from "../context/MarketContext";
import { listarCategoriasGlobais } from "../services/firestore/categorias";

export default function ProdutoForm({ produto, onCancel, onSubmit }) {
  const { marketId } = useMarket();

  const [categorias, setCategorias] = useState([]);

  const [form, setForm] = useState({
    id: produto?.id || "",
    id_produto: produto?.id_produto || "",
    nome: produto?.nome || "",
    categoria: produto?.categoria || "",
    descricao: produto?.descricao || "",
    quantidade: produto?.quantidade ?? 0,
    preco: produto?.preco?.toString() || "",
    desconto: produto?.desconto ?? 0,
    disponivel: produto?.disponivel ?? true,
    unidade_de_medida: produto?.unidade_de_medida || "un",
    volume: produto?.volume ?? 1,
    marca: produto?.marca || "",
    imagemUrl: produto?.imagemUrl || null,
  });

  const [preview, setPreview] = useState(produto?.imagemUrl || null);
  const [imagemFile, setImagemFile] = useState(null);

  const unidades = ["kg", "un", "L", "ml", "g"];

  // ----------------------------
  // Carregar categorias
  // ----------------------------
  useEffect(() => {
    const load = async () => {
      const lista = await listarCategoriasGlobais();
      setCategorias(lista.map((c) => c.nome));
    };
    load();
  }, []);

  // ----------------------------
  // Escolher imagem
  // ----------------------------
  const escolherImagem = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!res.canceled) {
      const asset = res.assets[0];
      setPreview(asset.uri);
      setImagemFile(asset);
    }
  };

  // ----------------------------
  // Preço — aceitar "," e "."
  // ----------------------------
  const handlePreco = (txt) => {
    let cleaned = txt.replace(/,/g, ".").replace(/[^\d.]/g, "");

    const partes = cleaned.split(".");
    if (partes.length > 2) cleaned = partes[0] + "." + partes[1];

    setForm((s) => ({ ...s, preco: cleaned }));
  };

  // ----------------------------
  // Enviar formulário
  // ----------------------------
  const salvar = () => {
    if (!form.nome.trim()) {
      Alert.alert("Erro", "O nome é obrigatório.");
      return;
    }

    if (!form.categoria.trim()) {
      Alert.alert("Erro", "A categoria é obrigatória.");
      return;
    }

    if (!form.preco || isNaN(Number(form.preco))) {
      Alert.alert("Erro", "Preço inválido.");
      return;
    }

    const precoNumber = Number(form.preco);
    const descontoNumber = Number(form.desconto);

    const precoFinal =
      descontoNumber > 0
        ? Number((precoNumber * (1 - descontoNumber / 100)).toFixed(2))
        : null;

    const payload = {
      ...form,
      preco: precoNumber,
      desconto: descontoNumber,
      preco_final: precoFinal,
      quantidade: Number(form.quantidade),
      volume: Number(form.volume),
      id_mercado: marketId,
      imagemUrl: form.imagemUrl || "",
    };

    onSubmit(payload, imagemFile);
  };

  return (
    <ScrollView style={{ flex: 1, padding: 20, paddingTop: 70 }}>
      <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 20 }}>
        {form.id ? "Editar Produto" : "Novo Produto"}
      </Text>

      {/* Nome */}
      <Text style={{ marginBottom: 6 }}>Nome *</Text>
      <TextInput
        value={form.nome}
        onChangeText={(t) => setForm((s) => ({ ...s, nome: t }))}
        style={{
          backgroundColor: "#eee",
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* Categoria */}
      <Text style={{ marginBottom: 6 }}>Categoria *</Text>
      <View
        style={{
          backgroundColor: "#eee",
          borderRadius: 8,
          marginBottom: 15,
          padding: 4,
        }}
      >
        {categorias.map((c) => (
          <TouchableOpacity
            key={c}
            onPress={() => setForm((s) => ({ ...s, categoria: c }))}
            style={{
              padding: 10,
              backgroundColor: form.categoria === c ? "#cde8cd" : "transparent",
              borderRadius: 6,
            }}
          >
            <Text>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Preço */}
      <Text style={{ marginBottom: 6 }}>Preço *</Text>
      <TextInput
        value={form.preco}
        onChangeText={handlePreco}
        keyboardType="decimal-pad"
        placeholder="0,00"
        style={{
          backgroundColor: "#eee",
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* Desconto */}
      <Text style={{ marginBottom: 6 }}>Desconto (%)</Text>
      <TextInput
        value={String(form.desconto)}
        onChangeText={(t) =>
          setForm((s) => ({ ...s, desconto: Number(t) || 0 }))
        }
        keyboardType="numeric"
        style={{
          backgroundColor: "#eee",
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* Quantidade */}
      <Text style={{ marginBottom: 6 }}>Quantidade</Text>
      <TextInput
        value={String(form.quantidade)}
        onChangeText={(t) =>
          setForm((s) => ({ ...s, quantidade: Number(t) || 0 }))
        }
        keyboardType="numeric"
        style={{
          backgroundColor: "#eee",
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* Unidade + volume */}
      <Text style={{ marginBottom: 6 }}>Unidade de Medida</Text>
      <View style={{ flexDirection: "row", marginBottom: 15 }}>
        {unidades.map((u) => (
          <TouchableOpacity
            key={u}
            onPress={() => setForm((s) => ({ ...s, unidade_de_medida: u }))}
            style={{
              padding: 10,
              marginRight: 10,
              backgroundColor:
                form.unidade_de_medida === u ? "#cde8cd" : "#eee",
              borderRadius: 8,
            }}
          >
            <Text>{u}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={{ marginBottom: 6 }}>Volume</Text>
      <TextInput
        value={String(form.volume)}
        onChangeText={(t) => setForm((s) => ({ ...s, volume: Number(t) || 1 }))}
        keyboardType="numeric"
        style={{
          backgroundColor: "#eee",
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* Marca */}
      <Text style={{ marginBottom: 6 }}>Marca</Text>
      <TextInput
        value={form.marca}
        onChangeText={(t) => setForm((s) => ({ ...s, marca: t }))}
        style={{
          backgroundColor: "#eee",
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      {/* Descrição */}
      <Text style={{ marginBottom: 6 }}>Descrição</Text>
      <TextInput
        value={form.descricao}
        onChangeText={(t) => setForm((s) => ({ ...s, descricao: t }))}
        multiline
        style={{
          backgroundColor: "#eee",
          padding: 12,
          minHeight: 90,
          marginBottom: 15,
          borderRadius: 8,
          textAlignVertical: "top",
        }}
      />

      {/* Imagem */}
      <TouchableOpacity
        style={{
          backgroundColor: "#4caf50",
          padding: 12,
          borderRadius: 8,
          alignItems: "center",
          marginBottom: 15,
        }}
        onPress={escolherImagem}
      >
        <Text style={{ color: "#fff" }}>Selecionar Imagem</Text>
      </TouchableOpacity>

      {preview && (
        <Image
          source={{ uri: preview }}
          style={{
            width: "100%",
            height: 200,
            borderRadius: 10,
            marginBottom: 20,
          }}
          resizeMode="contain"
        />
      )}

      {/* Ações */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 40 }}>
        <TouchableOpacity
          onPress={salvar}
          style={{
            backgroundColor: "#2196f3",
            padding: 14,
            borderRadius: 8,
            width: "48%",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>
            {form.id ? "Salvar" : "Criar"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onCancel}
          style={{
            backgroundColor: "#999",
            padding: 14,
            borderRadius: 8,
            width: "48%",
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
