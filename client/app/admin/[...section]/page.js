import AdminWorkspace from '../../components/AdminWorkspace';

export default function AdminSectionPage({ params }) {
  return <AdminWorkspace section={params.section.join('/')} />;
}
