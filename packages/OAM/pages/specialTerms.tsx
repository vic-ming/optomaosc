import React from 'react';
import { AppShell, Divider, Text, rem } from '@mantine/core';
import { usePolicyStyles } from '../hooks/usePolicyStyles';
import { OptomaImage } from '../components/base/Image';

export default function SpecialTerms() {
  const { classes } = usePolicyStyles();
  const currentYear = new Date().getFullYear();
  return (
    <AppShell className={classes.shell}>
      <OptomaImage className={classes.logo} />
      <Text className={classes.title}>Special Terms for Education Institutions</Text>
      <p className={classes.date}>Last Update: 3rd March, 2025</p>

      <Text className={classes.subTitle}>Introduction</Text>
      <p>
        These special terms (these &quot;<strong>Special Terms</strong>&quot;) apply to Educational
        Institutions which use or plan to use Optoma Solution Suite (&quot;<strong>OSS</strong>
        &quot;).
      </p>
      <p>
        Please read these Special Terms carefully before using this product. These Special Terms
        should be read in conjunction with our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Terms and Conditions
          </a>
        </strong>{' '}
        and{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>
        .
      </p>
      <p>
        Unless otherwise defined herein, capitalised terms in these Special Terms shall have the
        same meaning as those in the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Standard Terms and Conditions
          </a>
        </strong>{' '}
        and{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>
        .
      </p>
      <p>
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            The Standard Terms and Conditions
          </a>
        </strong>{' '}
        form part of these OSS Special Terms. If there is an inconsistency between any of the
        provisions in the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Standard Terms and Conditions
          </a>
        </strong>{' '}
        and the Special Terms, the provisions in these Special Terms shall prevail.
      </p>

      <Text className={classes.subTitle}>Minors using OSS</Text>
      <p>
        Whilst we do not license OSS to minors, it may be Licensed to Educational Institutions that
        will manage and register user accounts for their students (&quot;Authorised Students&quot;),
        who may be considered minors in their respective jurisdiction. Where this is so, these
        Special Terms apply.
      </p>
      <p>
        If parent or legal guardian whose child attends an Educational Institution that uses OSS
        reads these terms, please read our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/childrenPrivacy">
            Privacy Policy for Children
          </a>
        </strong>{' '}
        and{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/directNotice">
            Direct Notice to Educational Institutions
          </a>
        </strong>{' '}
        to understand our position on consent as well as how we process personal data.
      </p>

      <Text className={classes.subTitle}>Regulations</Text>
      <p>
        As the Licensor of our Services, we are required to comply with certain laws and regulations
        including, without limitation, the European Union General Data Protection Regulation (&quot;
        <strong>GDPR</strong>&quot;), the United Kingdom GDPR, the United States’ California
        Consumer Privacy Act (&quot;<strong>CCPA</strong>&quot;), Children’s Online Privacy
        Protection Act (&quot;<strong>COPPA</strong>&quot;) and Family Educational Rights and
        Privacy Act (&quot;<strong>FERPA</strong>&quot;). For example, under COPPA, we must provide
        notice about our practices with respect to information collected regarding children under 13
        years of age and obtain consent for the information collection from children.
      </p>

      <Text className={classes.subTitle}>Your Content</Text>
      <p>
        Educational Institutions, their employees, a party acting on their behalf and their
        Authorised Students may, but are under no obligation to upload, share or store any
        information or record relating to their students which may contain personal data (including,
        without limitation, profile photo, name, home address, age, email, other contact information
        or education record) (&quot;<strong>Your Content</strong>&quot;). Your Content is owned and
        maintained by the Educational Institutions. We do not claim any ownership rights in Your
        Content, which is and will continue to be the exclusive property and under the control of
        the Educational Institution. We will process Your Content for no other purpose than to
        provide the Services as set forth under these Terms, the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Standard Terms and Conditions
          </a>
        </strong>
        , our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>
        , our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/directNotice">
            Direct Notice to Educational Institutions
          </a>
        </strong>{' '}
        and our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/childrenPrivacy">
            Privacy Policy for Children
          </a>
        </strong>
        , or as otherwise permitted under applicable law.
      </p>

      <Text className={classes.subTitle}>
        <em>Warranties and Representations</em>
      </Text>
      <p>The Educational Institution hereby warrants and represents that:</p>
      <ul>
        <li>
          any party acting on behalf of the Educational Institution is duly authorised to represent
          the Educational Institution in relation to the Licensing and use of OSS;
        </li>
        <li>
          where users are minors, the Educational Institution has obtained the verifiable parental
          consent required by the relevant laws and regulations authorising the collection and
          processing of student data through the use of OSS;
        </li>
        <li>
          the Educational Institution is the owner or licensee of the Content which does not violate
          or infringe or promote the violation or infringement of another’s rights, including
          intellectual property rights; and
        </li>
        <li>
          the Educational Institution has the right and authority to upload, post or otherwise
          create the Content and user accounts for their students.
        </li>
      </ul>

      <Text className={classes.subTitle}>
        <em>Undertaking</em>
      </Text>
      <p>Educational Institutions agree and undertake to:</p>
      <ul>
        <li>
          abide by the legal requirements in their jurisdiction for obtaining clear parental consent
          for minor children to have an account created for, and the use of OSS (in case the
          Education Institution has not obtained verifiable parent consent) and where required,
          provide parents with copies of the{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/termsConditions">
              Standard Terms and Conditions
            </a>
          </strong>
          , these OSS Special Terms, our{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/privacy">
              Privacy Policy
            </a>
          </strong>{' '}
          and our{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/childrenPrivacy">
              Privacy Policy for Children
            </a>
          </strong>{' '}
          and obtain verifiable parental consent for collection of personal information from their
          Authorised Students prior to the creation of accounts for their Authorised Students and
          the use of our Services and the Content. A sample verifiable parental consent form can be
          found at the end of our{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/directNotice">
              Direct Notice to Educational Institutions
            </a>
          </strong>
          . We also recommend providing parents with a copy of our{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/directNotice">
              Direct Notice to Educational Institutions
            </a>
          </strong>
          ;
        </li>
        <li>
          ensure that access to OSS is not granted to anyone outside the Education Institution or
          other than their current employees and Authorised Students;
        </li>
        <li>
          keep signed verifiable parental consent forms on file and provide them to us upon our
          request; and
        </li>
        <li>
          monitor, supervise and manage all access, use, activities and Content added to OSS by the
          Education Institution, their employees and their Authorised Students to ensure that such
          access, use, activities and Content are in compliance with the{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/termsConditions">
              Standard Terms and Conditions
            </a>
          </strong>{' '}
          and these Special Terms; and
        </li>
        <li>
          take immediate action to rectify any misuse of the services or breach of the Standard
          Terms and Conditions and Special Terms.
        </li>
      </ul>

      <Divider my={rem(30)} />
      <Text className={classes.copyright}>Copyright {currentYear} Optoma Corporation</Text>
    </AppShell>
  );
}
