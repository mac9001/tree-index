import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { ListsPage } from './pages/ListsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';
import { TreeDetailPage } from './pages/TreeDetailPage';
import { TreesPage } from './pages/TreesPage';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/trees/" element={<TreesPage />} />
        <Route path="/trees" element={<TreesPage />} />
        <Route path="/trees/:id/" element={<TreeDetailPage />} />
        <Route path="/trees/:id" element={<TreeDetailPage />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/lists/" element={<ListsPage />} />
        <Route path="/lists" element={<ListsPage />} />
        <Route path="/lists/:id/" element={<ListsPage />} />
        <Route path="/lists/:id" element={<ListsPage />} />
        <Route path="/regions/:id/" element={<GroupPage kind="region" />} />
        <Route path="/regions/:id" element={<GroupPage kind="region" />} />
        <Route path="/species-groups/:id/" element={<GroupPage kind="species-group" />} />
        <Route path="/species-groups/:id" element={<GroupPage kind="species-group" />} />
        <Route path="/record-types/:id/" element={<GroupPage kind="record-type" />} />
        <Route path="/record-types/:id" element={<GroupPage kind="record-type" />} />
        <Route path="/statuses/:id/" element={<GroupPage kind="status" />} />
        <Route path="/statuses/:id" element={<GroupPage kind="status" />} />
        <Route path="/countries/:id/" element={<GroupPage kind="country" />} />
        <Route path="/countries/:id" element={<GroupPage kind="country" />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
