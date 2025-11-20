import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    onSnapshot,
    query,
    serverTimestamp,
    updateDoc,
    where
} from "firebase/firestore";

// import { excluirImagemCloudinary, uploadParaCloudinary } from "../../hooks/cloudinaryUpload";
import { db } from '../firebase';

export const produtosRef = collection(db, "produtos");

export const listarCategoriasGlobais = async () => {
  try {
    const snapshot = await getDocs(collection(db, "categorias"));
    return snapshot.docs.map((doc) => doc.data().nome);
  } catch (error) {
    console.error("Erro ao buscar categorias:", error);
    return [];
  }
};

export const escutarTodosProdutos = (callback) => {
  return onSnapshot(produtosRef, (snapshot) => {
    const produtos = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(produtos);
  });
};

export const escutarProdutosPorMercado = (id_mercado, callback) => {
  const q = query(produtosRef, where("id_mercado", "==", id_mercado));
  return onSnapshot(q, (snapshot) => {
    const produtos = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    callback(produtos);
  });
};

export const criarProduto = async (dados, imagemBase64) => {
  try {
    if (!dados.id_mercado) throw new Error("Produto precisa estar vinculado a um mercado.");
    if (!dados.nome) throw new Error("Nome inválido");

    const id_produto = Date.now();

    const q = query(
      produtosRef,
      where("id_mercado", "==", dados.id_mercado),
      where("id_produto", "==", id_produto)
    );
    const res = await getDocs(q);
    if (!res.empty) throw new Error("Conflito de id_produto, tente novamente");


    let imagemUrl = "";
    let imagemId = "";

    if (imagemBase64) {
      const imgData = await uploadParaCloudinary(imagemBase64);
      imagemUrl = imgData?.url || "";
      imagemId = imgData?.public_id || "";
    }

    const preco = Number(dados.preco);
    const desconto = Number(dados.desconto || 0);
    const preco_final =
      desconto > 0 ? Number((preco * (1 - desconto / 100)).toFixed(2)) : preco;

    const novoProduto = {
      id_produto,
      nome: dados.nome,
      categoria: dados.categoria,
      descricao: dados.descricao || "",
      quantidade: Number(dados.quantidade),
      preco,
      desconto,
      preco_final,
      disponivel: dados.disponivel ?? true,
      unidade_de_medida: dados.unidade_de_medida,
      vendidos: 0,
      imagemUrl,
      imagemId,
      volume: dados.volume ? Number(dados.volume) : null,
      id_mercado: dados.id_mercado,
      marca: dados.marca || "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await addDoc(produtosRef, novoProduto);
    return { success: true };
  } catch (error) {
    console.error("Erro ao criar produto:", error);
    return { success: false, error: error.message };
  }
};

export const listarProdutosPorMercado = async (id_mercado) => {
  try {
    const q = query(produtosRef, where("id_mercado", "==", id_mercado));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error("Erro ao listar produtos:", error);
    return [];
  }
};

export const atualizarProduto = async (docId, dados, imagemBase64) => {
  try {
    const ref = doc(db, "produtos", docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return { success: false, error: "Produto não encontrado" };

    let imagemUrl = snap.data().imagemUrl;
    let imagemId = snap.data().imagemId;

    if (imagemBase64) {
      if (imagemId) await excluirImagemCloudinary(imagemId);

      const newImg = await uploadParaCloudinary(imagemBase64);
      imagemUrl = newImg?.url || "";
      imagemId = newImg?.public_id || "";
    }

    const preco = Number(dados.preco);
    const desconto = Number(dados.desconto || 0);
    const preco_final =
      desconto > 0 ? Number((preco * (1 - desconto / 100)).toFixed(2)) : preco;

    const updated = {
      nome: dados.nome,
      categoria: dados.categoria,
      descricao: dados.descricao || "",
      quantidade: Number(dados.quantidade),
      preco,
      desconto,
      preco_final,
      disponivel: dados.disponivel,
      unidade_de_medida: dados.unidade_de_medida,
      imagemUrl,
      imagemId,
      volume: dados.volume ? Number(dados.volume) : null,
      marca: dados.marca || "",
      updatedAt: serverTimestamp(),
    };

    await updateDoc(ref, updated);
    return { success: true };
  } catch (error) {
    console.error("Erro ao atualizar produto:", error);
    return { success: false, error: error.message };
  }
};

export const atualizarStatusProduto = async (docId, disponivel) => {
  try {
    const ref = doc(db, "produtos", docId);
    await updateDoc(ref, { disponivel, updatedAt: serverTimestamp() });
    return { success: true };
  } catch (error) {
    console.error("Erro ao atualizar status:", error);
    return { success: false, error: error.message };
  }
};

export const excluirProduto = async (docId) => {
  try {
    const ref = doc(db, "produtos", docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return { success: false, error: "Produto não encontrado" };

    const produto = snap.data();

    if (produto.imagemId) {
      await excluirImagemCloudinary(produto.imagemId);
    }

    await deleteDoc(ref);
    return { success: true };
  } catch (error) {
    console.error("Erro ao excluir produto:", error);
    return { success: false, error: error.message };
  }
};
