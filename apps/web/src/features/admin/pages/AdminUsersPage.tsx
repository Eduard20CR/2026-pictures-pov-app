import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import Pager from '../components/Pager'
import { useUsers } from '../hooks/useUsers'
import { Badge } from '../../../shared/ui/Badge'
import { Button } from '../../../shared/ui/Button'
import { Card, List, ListItem } from '../../../shared/ui/Card'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { Field } from '../../../shared/ui/Field'
import { PageLayout } from '../../../shared/ui/PageLayout'

// Admin page: every account, newest first, 20 per page, searchable by email (RF-ADM-09). Read only.
export default function AdminUsersPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const email = searchParams.get('email') ?? ''
    const page = Number(searchParams.get('page') ?? '0')
    const users = useUsers(email, page)

    function show(newEmail: string, newPage: number) {
        setSearchParams({ ...(newEmail ? { email: newEmail } : {}), page: String(newPage) })
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        show(String(new FormData(e.currentTarget).get('email') ?? '').trim(), 0)
    }

    return (
        <PageLayout title="Usuarios" backTo="/admin/events">
            {/* Keyed by the URL's search, so back and forward also reset the box. */}
            <form key={email} role="search" onSubmit={handleSubmit} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                    <Field label="Buscar por email" type="search" name="email" defaultValue={email} />
                </div>
                <Button type="submit" variant="secondary">Buscar</Button>
            </form>

            {users.isPending && <p className="text-muted">Cargando usuarios...</p>}
            {users.isError && <Card><p role="alert">No se pudieron cargar los usuarios.</p></Card>}
            {users.data && (users.data.items.length === 0 ? (
                <EmptyState icon="users" title={email ? `Ningún usuario coincide con "${email}".` : 'Todavía no hay usuarios.'} />
            ) : (
                <>
                    <List label="Usuarios">
                        {users.data.items.map((user) => (
                            <ListItem
                                key={user.id}
                                icon="user"
                                title={user.email}
                                subtitle={`Creado el ${new Date(user.createdAt).toLocaleDateString('es')}`}
                                trailing={user.admin ? <Badge>Administrador</Badge> : undefined}
                            />
                        ))}
                    </List>
                    <Pager page={page} totalPages={users.data.totalPages} onPageChange={(newPage) => show(email, newPage)} />
                </>
            ))}
        </PageLayout>
    )
}
