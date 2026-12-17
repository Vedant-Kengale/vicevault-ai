import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui'

export function SectionPlaceholderPage({ title, description, badge = 'COMING SOON' }) {
  return (
    <Card variant="glass" className="mx-auto max-w-2xl p-2">
      <CardHeader>
        <div className="mb-2">
          <Badge variant="purple" dot>
            <Sparkles className="h-3 w-3" />
            {badge}
          </Badge>
        </div>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link to="/">
          <Button variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back to Studio Overview
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
