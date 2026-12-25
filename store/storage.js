let AsyncStorage = null;
try { const mod = '@react-native-async-storage/async-storage'; AsyncStorage = require(mod).default; } catch (e) { AsyncStorage = null; }
const memory = new Map();
export const disk = {
  get: async (k) => { try { return AsyncStorage ? await AsyncStorage.getItem(k) : (memory.get(k) || null); } catch (e) { return null; } },
  set: async (k, v) => { try { if (AsyncStorage) await AsyncStorage.setItem(k, v); else memory.set(k, v); } catch (e) {} },
};
