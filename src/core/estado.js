/* estado de interação compartilhado entre os módulos */
export const ui = {
  focused:null,   // ferramenta em foco (câmera aproximada e painel aberto)
  hovered:null,   // ferramenta sob o mouse
  hoverNote:null, // id do post-it sob o mouse
  drag:null,      // arraste de post-it em andamento
  editing:null    // edição direta num post-it
};
