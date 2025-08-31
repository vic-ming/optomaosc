import React from 'react';
import { AppShell, Divider, Text, rem } from '@mantine/core';
import { usePolicyStyles } from '../hooks/usePolicyStyles';
import { OptomaImage } from '../components/base/Image';

export default function DirectNotice() {
  const { classes } = usePolicyStyles();
  const currentYear = new Date().getFullYear();
  return (
    <AppShell className={classes.shell}>
      <OptomaImage className={classes.logo} />
      <Text className={classes.title}>Direct Notice to Educational Institutions</Text>
      <p className={classes.date}>Last Update: 3rd March, 2025</p>

      <Text className={classes.subTitle}>
        <em>
          <span style={{ textDecoration: 'underline' }}>Introduction</span>
        </em>
      </Text>
      <p>
        As part of Optoma Corporation’s (&quot;Optoma&quot;, &quot;us&quot;, &quot;we&quot;,
        &quot;our&quot;) on-going commitment to compliance (for example with the United States
        Children’s Online Privacy Protection Act (&quot;COPPA&quot;)), this Notice is addressed to
        all Educational Institutions (&quot;School&quot;, &quot;you&quot;) who use our OSS services,
        to inform you about how Optoma collects, uses and discloses personal information about your
        students who are considered minors in your jurisdiction (for example, under COPPA, children
        who are under the age of 13).
      </p>
      <p>
        Consent is required from the parent or guardian of any minor student, before their personal
        data can be collected, used or disclosed. It is understood that the responsibility and
        obligation of collecting consent is with the School, and that Optoma will not collect, use
        or disclose this personal information without confirmation of the existence of this consent.
      </p>
      <p>
        By using OSS you are agreeing to our Standard Terms and Conditions, and Special Terms, and
        confirm that you have acquired the necessary consent from their student’s parent or
        guardian, permitting us to collect, use and disclose their child’s personal information, as
        provided below.
      </p>

      <Text className={classes.subTitle}>
        <em>
          <span style={{ textDecoration: 'underline' }}>Information We Collect</span>
        </em>
      </Text>
      <em>
        <span style={{ textDecoration: 'underline' }}>Direct</span>
      </em>
      <p>
        A School provides us directly with a child’s information when their account is created and
        thereafter when a student uses the services. As part of the account registration process, a
        School will provide us directly with the following information: school name and address,
        language of study, student name, email address and account password. We only collect as much
        information as is reasonably necessary to provide our services.
      </p>
      <em>
        <span style={{ textDecoration: 'underline' }}>Automated</span>
      </em>
      <p>
        We use certain technologies, such as cookies, to automatically collect information from our
        users (including your students) when they visit, use, access or navigate through our Sites
        and use certain features. The information we collect through these technologies may include
        Internet Protocol (IP) address, device identifier, as well as data input through a child’s
        use of the services. We only collect as much information as is reasonably necessary to
        provide our services.
      </p>
      <p>
        We may also use anonymized, non-personal information we collect through these technologies
        with personal information that we collect in order to improve our services.
      </p>
      <p>
        We also use Google Analytics which collects a device’s location, internet log information
        and general visitor behavior information in an anonymous way. This information is then used
        to analyze and evaluate the use of our Sites and to compile statistical reports on user
        activity. You can find more information about how data is collected and processed in
        connection with the Google Analytics service. You can also read Google’s privacy policy.
      </p>
      <p>We only collect as much information as is reasonably necessary to provide our services.</p>

      <Text className={classes.subTitle}>
        <em>
          <span style={{ textDecoration: 'underline' }}>
            Users Make Personal Information Publicly Available
          </span>
        </em>
      </Text>
      <p>
        We enable users to interact, collaborate or communicate with others on or through our Sites.
        The nature of these features allows users to write, input, submit, share, upload or store in
        our Sites any content or any record directly related to the child which may contain
        personally identifiable information and is maintained by you, your teachers or any party
        acting on your behalf. We do not monitor or review this content or record before or after it
        is written, inputted, submitted, shared, uploaded or stored on our Sites, and we do not
        control the actions of any user or any parties with whom such user interacts, collaborates
        or communicates. You, your teachers and any party acting on your behalf shall educate the
        Authorised Students about safety online and to carefully monitor, supervise and manage their
        use of social features to ensure they do not disclose their personal information on or
        through our Sites.
      </p>

      <Text className={classes.subTitle}>
        <em>
          <span style={{ textDecoration: 'underline' }}>
            How We Might Disclose Personal Information
          </span>
        </em>
      </Text>
      <p>We disclose personal information:</p>
      <ul>
        <li>to the School, parents, teachers and classmates;</li>
        <li>
          if we are required to do so by law or legal process, such as to comply with any court
          order or subpoena or to respond to any government or regulatory request.
        </li>
        <li>
          if we believe disclosure is necessary or appropriate to protect the rights, property, or
          safety of Optoma Group, our customers or others, including to:
        </li>
        <ul>
          <li>protect the safety of a child;</li>
          <li>protect the safety and security of our Site; or</li>
          <li>enable us to take precautions against liability.</li>
        </ul>
        <li>To law enforcement agencies or for an investigation related to public safety.</li>
      </ul>

      <Text className={classes.subTitle}>
        <em>
          <span style={{ textDecoration: 'underline' }}>Contact Us</span>
        </em>
      </Text>
      <p>If you have any questions, please don’t hesitate to contact us. We are happy to help.</p>

      <p>In the US:</p>
      <ul>
        <li>Call 510-897-8600 or toll free at 1-888-289-6786; or</li>
        <li>
          Email <a href="mailto:privacy@optoma.com">privacy@optoma.com</a>; or
        </li>
        <li>Complete the request form; or</li>
        <li>By post to Optoma Technology Inc., 47697 Westinghouse Dr, Fremont, CA 94539, USA.</li>
      </ul>
      <p>Europe:</p>
      <ul>
        <li>
          Email <a href="mailto:gdpr@optoma.co.uk">gdpr@optoma.co.uk</a>; or
        </li>
        <li>
          By post to Optoma Europe Ltd, 1 Bourne End Mills, Hemel Hempstead, HP1 2UJ, United
          Kingdom; or
        </li>
        <li>Call +44 (0) 1923 691 800</li>
      </ul>
      <p>In Asia Pacific:</p>
      <ul>
        <li>
          Email <a href="mailto:opt.gdpr@optoma.com">opt.gdpr@optoma.com</a>; or
        </li>
        <li>
          By post to Optoma Corporation, 12F, NO. 213, SEC. 3, Beixin Rd., Xindian Dist., New Taipei
          City, Taiwan.
        </li>
      </ul>

      <Divider my={rem(30)} />
      <Text className={classes.copyright}>Copyright {currentYear} Optoma Corporation</Text>
    </AppShell>
  );
}
