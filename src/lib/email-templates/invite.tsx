import * as React from 'react'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from '@react-email/components'

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
}

export const InviteEmail = ({
  siteName,
  siteUrl,
  confirmationUrl,
}: InviteEmailProps) => (
  <Html lang="hr" dir="ltr">
    <Head>
      <style>{darkModeCss}</style>
    </Head>
    <Preview>Pozivnica za {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Pozivnica za Pokupi</Heading>
        <Text style={text}>
          Pozivnica za{' '}
          <Link href={siteUrl} style={link}>
            <strong>{siteName}</strong>
          </Link>
          . Klikni na gumb ispod za prihvaćanje pozivnice i postavljanje
          lozinke za svoj račun.
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Postavi lozinku
        </Button>
        <Text style={footer}>
          Ako nisi očekivao/la ovu pozivnicu, zanemari ovu
          poruku.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default InviteEmail

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '32px 25px', maxWidth: '480px' }
const h1 = {
  fontSize: '22px',
  fontWeight: 'bold' as const,
  color: '#174C35',
  margin: '0 0 20px',
}
const text = {
  fontSize: '14px',
  color: '#55575d',
  lineHeight: '1.5',
  margin: '0 0 25px',
}
const link = { color: 'inherit', textDecoration: 'underline' }
const button = {
  backgroundColor: '#174C35',
  color: '#ffffff',
  fontSize: '14px',
  border: '1px solid #174C35',
  borderRadius: '8px',
  padding: '12px 20px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
// Rendered as a text child, which React may HTML-escape: keep this CSS free of >, &, and quotes.
const darkModeCss = `
  @media (prefers-color-scheme: dark) {
    .dm-btn { background-color: #ffffff !important; color: #174C35 !important; }
  }
  [data-ogsc] .dm-btn { background-color: #ffffff !important; color: #174C35 !important; }
  [data-ogsb] .dm-btn { background-color: #ffffff !important; color: #174C35 !important; }
`
