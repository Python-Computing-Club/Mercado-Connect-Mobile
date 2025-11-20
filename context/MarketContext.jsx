import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, onSnapshot } from "firebase/firestore";
import { createContext, useContext, useEffect, useState } from "react";
import { db } from "../services/firebase";

const MarketContext = createContext();

export const MarketProvider = ({ children }) => {
  const [marketId, setMarketId] = useState("1zkPaIeTLmdDXlyeAmQg");
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMarket = async () => {
      try {
        const storedId = await AsyncStorage.getItem("@marketId");
        if (storedId) setMarketId(storedId);
      } catch (e) {
        console.log("Erro ao carregar MarketId:", e);
      } finally {
        setLoading(false);
      }
    };

    loadMarket();
  }, []);

  useEffect(() => {
    if (!marketId) return;

    const ref = doc(db, "mercados", marketId);

    const unsubscribe = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        setMarket({ id: snap.id, ...snap.data() });
      } else {
        setMarket(null);
      }
    });

    return () => unsubscribe();
  }, [marketId]);

  const setActiveMarket = async (id) => {
    try {
      setMarketId(id);
      await AsyncStorage.setItem("@marketId", id);
    } catch (error) {
      console.log("Erro ao salvar MarketId:", error);
    }
  };

  return (
    <MarketContext.Provider
      value={{
        market,
        marketId,
        loading,
        setActiveMarket,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => useContext(MarketContext);
