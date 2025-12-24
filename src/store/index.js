import { createStore } from 'vuex'

const store = createStore({
  state: {
    forms: JSON.parse(localStorage.getItem('forms')) || [],
    currentForm: null,
    formComponents: []
  },
  mutations: {
    ADD_FORM(state, form) {
      state.forms.push(form)
      localStorage.setItem('forms', JSON.stringify(state.forms))
    },
    UPDATE_FORM(state, { id, form }) {
      const index = state.forms.findIndex(f => f.id === id)
      if (index !== -1) {
        state.forms[index] = form
        localStorage.setItem('forms', JSON.stringify(state.forms))
      }
    },
    DELETE_FORM(state, id) {
      state.forms = state.forms.filter(f => f.id !== id)
      localStorage.setItem('forms', JSON.stringify(state.forms))
    },
    SET_CURRENT_FORM(state, form) {
      state.currentForm = form
    },
    ADD_FORM_COMPONENT(state, component) {
      state.formComponents.push(component)
    },
    UPDATE_FORM_COMPONENT(state, { id, component }) {
      const index = state.formComponents.findIndex(c => c.id === id)
      if (index !== -1) {
        state.formComponents[index] = component
      }
    },
    DELETE_FORM_COMPONENT(state, id) {
      state.formComponents = state.formComponents.filter(c => c.id !== id)
    },
    SET_FORM_COMPONENTS(state, components) {
      state.formComponents = components
    }
  },
  actions: {
    addForm({ commit }, form) {
      commit('ADD_FORM', form)
    },
    updateForm({ commit }, payload) {
      commit('UPDATE_FORM', payload)
    },
    deleteForm({ commit }, id) {
      commit('DELETE_FORM', id)
    },
    setCurrentForm({ commit }, form) {
      commit('SET_CURRENT_FORM', form)
    },
    addFormComponent({ commit }, component) {
      commit('ADD_FORM_COMPONENT', component)
    },
    updateFormComponent({ commit }, payload) {
      commit('UPDATE_FORM_COMPONENT', payload)
    },
    deleteFormComponent({ commit }, id) {
      commit('DELETE_FORM_COMPONENT', id)
    },
    setFormComponents({ commit }, components) {
      commit('SET_FORM_COMPONENTS', components)
    }
  },
  getters: {
    getFormById: (state) => (id) => {
      return state.forms.find(f => f.id === id)
    },
    getAllForms: (state) => {
      return state.forms
    },
    getCurrentForm: (state) => {
      return state.currentForm
    },
    getFormComponents: (state) => {
      return state.formComponents
    }
  }
})

export default store