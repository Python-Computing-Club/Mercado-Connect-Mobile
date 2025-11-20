import { MaterialIcons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useMarket } from "../../context/MarketContext";
export default function Home() {
    const { market } = useMarket();
    const router = useRouter();

    return (
      <>
      <Stack.Screen
              options={{
                headerShown: false,
              }}
            />
            <ScrollView style={styles.container}>
            <View style={styles.banner}>
                <Image
                    source={require("../../assets/banner.jpg")}
                    style={styles.bannerImage}
                />
                <View style={styles.bannerOverlay} />
                <Text style={styles.bannerText}>
                    Bem-vindo, {market?.estabelecimento || "Mercado"}
                </Text>
            </View>

            <Text style={styles.sectionTitle}>
                Uma maneira simplificada de continuar conectado com seu negócio à distância!
            </Text>
            <View style={styles.cardContainer}>

                <TouchableOpacity
                    style={styles.card}
                    onPress={() => router.push("/Pedidos")}
                >
                    <MaterialIcons name="receipt-long" size={42} color="#012E0D" />
                    <Text style={styles.cardTitle}>Acompanhar Pedidos</Text>
                    <Text style={styles.cardSubtitle}>
                        Acompanhe como estão os seus pedidos em tempo real
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.card}
                    onPress={() => router.push("/Estoque")}
                >
                    <MaterialIcons name="inventory" size={42} color="#012E0D" />
                    <Text style={styles.cardTitle}>Estoque</Text>
                    <Text style={styles.cardSubtitle}>
                        Tenha o controle do seu estoque de forma fácil e rápida!
                    </Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
      </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f6fa",
    },

    banner: {
        width: "100%",
        height: 300,
        marginBottom: 20,
        position: "relative",
    },
    bannerImage: {
        width: "100%",
        height: "100%"
    },
    bannerOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.4)",
    },
    bannerText: {
        position: "absolute",
        bottom: 20,
        left: 20,
        color: "#fff",
        fontSize: 22,
        fontWeight: "bold",
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginHorizontal: 15,
        marginBottom: 15,
        color: "#012E0D"
    },

    cardContainer: {
        paddingHorizontal: 15,
        marginBottom: 30,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 20,
        marginBottom: 15,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
        alignItems: "flex-start",
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginTop: 10,
        color: "#012E0D"
    },
    cardSubtitle: {
        marginTop: 4,
        fontSize: 14,
        color: "#666",
    },
});
