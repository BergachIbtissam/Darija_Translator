
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Share,
} from 'react-native';

import Clipboard from '@react-native-clipboard/clipboard';
import { StatusBar } from 'expo-status-bar';

import TranslatorClient from './src/TranslatorClient';

export default function App() {
  const [sourceLanguage, setSourceLanguage] = useState('English');
  const [sourceText, setSourceText] = useState('');
  const [resultText, setResultText] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);

  const authenticate = () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Attention', 'Entre ton nom utilisateur et ton mot de passe.');
      return;
    }

    setAuthenticated(true);
    Alert.alert('Connexion', 'Identifiants saisis. Tu peux lancer la traduction.');
  };

  const translateText = async () => {
    if (!sourceText.trim()) {
      Alert.alert('Attention', 'Entre un texte à traduire.');
      return;
    }

    if (!authenticated) {
      Alert.alert('Connexion', 'Connecte-toi avant de traduire.');
      return;
    }

    setLoading(true);
    setResultText('');

    const response = await TranslatorClient.translate(
        sourceText.trim(),
        sourceLanguage,
        username,
        password
    );

    setLoading(false);

    if (response.success) {
      setResultText(response.translation);
    } else {
      Alert.alert('Erreur de traduction', response.error);

      if (response.error === 'Identifiants incorrects.') {
        setAuthenticated(false);
      }
    }
  };

  const clearText = () => {
    setSourceText('');
    setResultText('');
  };

  const copyResult = () => {
    if (!resultText) {
      Alert.alert('Attention', 'Aucune traduction à copier.');
      return;
    }

    Clipboard.setString(resultText);
    Alert.alert('Succès', 'Traduction copiée.');
  };

  const shareResult = async () => {
    if (!resultText) {
      Alert.alert('Attention', 'Aucune traduction à partager.');
      return;
    }

    try {
      await Share.share({
        message: resultText,
      });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager la traduction.');
    }
  };

  return (
      <View style={styles.container}>
        <StatusBar style="dark" />

        <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.logo}>🌍</Text>
            <Text style={styles.title}>Darija Translator</Text>
            <Text style={styles.subtitle}>
              Translate your words into Moroccan Darija
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Source Language</Text>

            <View style={styles.languageContainer}>
              <TouchableOpacity
                  style={[
                    styles.languageButton,
                    sourceLanguage === 'English' && styles.selectedLanguage,
                  ]}
                  onPress={() => setSourceLanguage('English')}
              >
                <Text
                    style={[
                      styles.languageText,
                      sourceLanguage === 'English' && styles.selectedLanguageText,
                    ]}
                >
                  🇬🇧 English
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                  style={[
                    styles.languageButton,
                    sourceLanguage === 'French' && styles.selectedLanguage,
                  ]}
                  onPress={() => setSourceLanguage('French')}
              >
                <Text
                    style={[
                      styles.languageText,
                      sourceLanguage === 'French' && styles.selectedLanguageText,
                    ]}
                >
                  🇫🇷 French
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Enter your text</Text>

            <TextInput
                style={styles.textInput}
                placeholder="Write something here..."
                placeholderTextColor="#999"
                multiline
                value={sourceText}
                onChangeText={setSourceText}
                textAlignVertical="top"
            />

            <TouchableOpacity
                style={styles.clearButton}
                onPress={clearText}
            >
              <Text style={styles.clearText}>✕ Clear</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.translateButton}
                onPress={translateText}
                disabled={loading}
            >
              {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
              ) : (
                  <Text style={styles.translateText}>
                    ✨ Translate to Darija
                  </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>Moroccan Darija 🇲🇦</Text>

            <Text style={styles.resultText}>
              {resultText || 'Your translation will appear here...'}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                  style={styles.actionButton}
                  onPress={copyResult}
              >
                <Text style={styles.actionText}>📋 Copy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                  style={styles.actionButton}
                  onPress={shareResult}
              >
                <Text style={styles.actionText}>📤 Share</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.loginTitle}>🔐 Authentication</Text>

            <TextInput
                style={styles.input}
                placeholder="Username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <TouchableOpacity
                style={styles.loginButton}
                onPress={authenticate}
            >
              <Text style={styles.loginButtonText}>
                {authenticated ? '✓ Connected' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            Darija Translator © 2026
          </Text>
        </ScrollView>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5FC',
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 25,
  },

  logo: {
    fontSize: 45,
    marginBottom: 8,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#8A35B5',
  },

  subtitle: {
    color: '#777',
    marginTop: 7,
    textAlign: 'center',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
  },

  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#444',
    marginBottom: 10,
  },

  languageContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },

  languageButton: {
    flex: 1,
    padding: 13,
    borderRadius: 12,
    backgroundColor: '#F0ECF5',
    alignItems: 'center',
  },

  selectedLanguage: {
    backgroundColor: '#8A35B5',
  },

  languageText: {
    color: '#555',
    fontWeight: '600',
  },

  selectedLanguageText: {
    color: '#FFFFFF',
  },

  textInput: {
    minHeight: 130,
    borderWidth: 1,
    borderColor: '#E2D8EB',
    borderRadius: 12,
    padding: 13,
    fontSize: 15,
    color: '#333',
  },

  clearButton: {
    alignSelf: 'flex-end',
    padding: 10,
  },

  clearText: {
    color: '#8A35B5',
    fontWeight: 'bold',
  },

  translateButton: {
    backgroundColor: '#963FBD',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },

  translateText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
  },

  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8A35B5',
    marginBottom: 15,
  },

  resultText: {
    fontSize: 17,
    color: '#333',
    minHeight: 65,
    lineHeight: 28,
    textAlign: 'right',
  },

  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },

  actionButton: {
    flex: 1,
    backgroundColor: '#F1E7F8',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
  },

  actionText: {
    color: '#8A35B5',
    fontWeight: 'bold',
  },

  loginTitle: {
    color: '#8A35B5',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },

  input: {
    backgroundColor: '#F8F5FC',
    borderWidth: 1,
    borderColor: '#E2D8EB',
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
  },

  loginButton: {
    backgroundColor: '#8A35B5',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  footer: {
    textAlign: 'center',
    color: '#999',
    marginTop: 10,
  },
});
