import Header from './Header.jsx';
import DisplayOptions from './DisplayOptions.jsx';

export default { title: 'Shapeshift/Header', component: Header };

export const Plain = {};
export const WithDisplayOptions = {
  render: () => (
    <Header>
      <DisplayOptions on={{ calm: true }} toggle={() => {}} />
    </Header>
  ),
};
