import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageLayout } from '../../../shared/ui/PageLayout'

type Props = {
    title: string
    text: string
}

export function EventStatusScreen({ title, text }: Props) {
    return (
        <PageLayout tone="guest">
            <EmptyState icon="calendar" title={title} text={text} />
        </PageLayout>
    )
}
