/**
 * Módulo de Persistencia a LocalStorage
 * Maneja el guardado y carga de datos del formulario.
 */

export const STORAGE_KEY = 'DROP_CALC_DATA_V1';

export const PersistenceManager = {
    /**
     * Guarda el estado actual de los inputs
     * @param {Object} data - Objeto con los valores de los inputs
     */
    save: (data) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Error saving to localStorage", e);
        }
    },

    /**
     * Carga el estado guardado
     * @returns {Object|null} - Objeto con datos o null si no existe
     */
    load: () => {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error("Error loading from localStorage", e);
            return null;
        }
    },

    /**
     * Borra los datos guardados
     */
    clear: () => {
        localStorage.removeItem(STORAGE_KEY);
    }
};
