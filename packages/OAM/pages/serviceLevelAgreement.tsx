import React from 'react';
import { AppShell, Divider, Text, rem } from '@mantine/core';
import { usePolicyStyles } from '../hooks/usePolicyStyles';
import { OptomaImage } from '../components/base/Image';

export default function ServiceLevelAgreement() {
  const { classes } = usePolicyStyles();
  const currentYear = new Date().getFullYear();
  return (
    <AppShell className={classes.shell}>
      <OptomaImage className={classes.logo} />
      <Text className={classes.title}>Optoma Management Suite Service Level Agreement</Text>
      <p className={classes.date}>Last Update: 3rd March, 2025</p>

      <Text className={classes.subTitle}>Introduction</Text>
      <p>
        This service level agreement (this &quot;<strong>SLA</strong>&quot;) applies to Optoma
        Management Suite (our &quot;Services&quot;). This SLA does not apply to any Services
        provided free of charge. Unless otherwise stated, capitalised terms shall have the same
        meaning as those defined in the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Standard Terms and Conditions
          </a>
        </strong>
        . In the event of any inconsistency between this SLA and the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Standard Terms and Conditions
          </a>
        </strong>
        , this SLA shall prevail.
      </p>

      <Text className={classes.subTitle}>Service Level</Text>
      <p>
        We strive to achieve and maintain 99.5% or above uptime (the “<strong>Service Level</strong>
        ”).
      </p>

      <Text className={classes.subTitle}>Exclusions</Text>
      <p>
        When calculating the Service Level of our Services, we exclude downtimes caused by the
        following circumstances:
      </p>
      <ol>
        <li>
          <p>outside our reasonable control, including:</p>
          <ol type="a">
            <li>acts of God, flood, drought, earthquake or other natural disaster;</li>
            <li>epidemic or pandemic;</li>
            <li>
              terrorist attack, civil war, civil commotion or riots, war, threat of or preparation
              for war, armed conflict, imposition of sanctions, embargo, or breaking off of
              diplomatic relations;
            </li>
            <li>nuclear, chemical or biological contamination or sonic boom;</li>
            <li>
              any law or action taken by a government or public authority, including imposing an
              export or import restriction, quota or prohibition, or failing to grant a necessary
              licence or consent;
            </li>
            <li>collapse of buildings, fire, explosion or accident;</li>
            <li>any labour or trade dispute, strikes, industrial action or lockouts;</li>
            <li>
              non-performance by or failure suppliers, subcontractors or other third-party service
              providers;
            </li>
            <li>interruption or failure of utility service; and</li>
            <li>
              internet access, or a network or device failure or related problems beyond the limits
              (or scope) of our Services;
            </li>
          </ol>
        </li>
        <li>
          the use of products, services, hardware, equipment, software or other technology not
          provided by us, including, but not limited to, issues resulting from inadequate bandwidth
          or related to third-party products, software or services;
        </li>
        <li>
          your use of our Services after we advised you to modify your use of our Services, if you
          did not modify your use as advised;
        </li>
        <li>
          during or with respect to preview, pre-release, beta or trial versions of our Services;
        </li>
        <li>
          your behaviour or activity, lack of action or inaction when required, or from your
          employees, agents, contractors, or vendors, or anyone gaining access to our network by
          means of your passwords or equipment, or otherwise resulting from your abusive behaviour,
          or your failure to follow appropriate security practices;
        </li>
        <li>
          your failure to adhere to any required configurations or changes, use supported platforms,
          use a reliable and stable network, or your use of our Services in a manner which is
          inconsistent with the features and functionality of our Services;
        </li>
        <li>the behaviour, unauthorised access, attack or activity of any third-party;</li>
        <li>
          during our scheduled maintenance, updates or upgrades for our Services. The performance of
          maintenance, update or upgrade may cause our Services to be temporarily inaccessible and
          our Services unavailable to you. Save for emergency reasons, we will use our commercially
          reasonable efforts to carry out such maintenance, update or upgrade in a manner that will
          avoid or minimise the unavailability of our Services; and
        </li>
        <li>
          our suspension or termination of your right to use our Service in accordance with the
          applicable laws, the{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/endUserLicenceAgreement">
              Optoma Management Suite End-user Licence Agreement
            </a>
          </strong>
          , the{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/termsConditions">
              Standard Terms and Conditions
            </a>
          </strong>
          , or such other terms and conditions applicable to you.
        </li>
      </ol>
      <p>
        Notwithstanding the foregoing, in the event of disputes over the Service Level calculation,
        our calculation shall be final and conclusive.
      </p>

      <Text className={classes.subTitle}>Disclaimers and Limitations of Liability</Text>
      <p>
        You accept responsibility for the selection of our Services and all the Content to achieve
        your intended results and acknowledge that our Services and all the Content have not been
        developed or designed to meet or support any individual requirements you have, including any
        particular cybersecurity requirements you might be subject to, or any regulated activity
        that you may be engaged in (“Regulated Activity”). If you use our Services or and the
        Content for any Regulated Activity, you use our Service and all the Content at your own
        risk. You agree to comply with any requirements that apply to such Regulated Activity from
        time to time (including in any jurisdiction in which you operate or where the Regulated
        Activity is undertaken) and to defend, indemnify and hold us harmless against any loss or
        damage (including regulatory fines or penalties) costs (including legal fees) and expenses
        which we may suffer or incur as a result of your breach.
      </p>
      <p>
        Notwithstanding the Service Level provided herein, our Services and all the Content are
        provided on an &quot;as is&quot; and &quot;as available&quot; basis with all faults and
        without warranty of any kind, whether expressed or implied.
      </p>
      <p>
        We do not exclude or limit in any way our liability to you where it would be unlawful to do
        so. This includes liability for death or personal injury caused by our negligence and for
        fraud or fraudulent misrepresentation. To the maximum extent permitted by applicable law, we
        disclaim and exclude all conditions, warranties, representations or other terms of any kind,
        expressed or implied, including, without limitation, those of quality, merchantability,
        fitness for a particular purpose, reasonable care and skill, reasonable time, usage, course
        of dealing and non-infringement with respect to our Services and all the Content, or that
        arise from a course of dealing, usage, or trade practice.
      </p>
      <p>
        We make no warranty, representation or promise that: (a) all or any part of our Services or
        any of the Content will meet the Service Level, your requirements or expectations; (b) all
        or any part of our Services or any of the Content will be available on an uninterrupted,
        timely, secure, vulnerability-free, virus-free or error-free basis; (c) the results that may
        be obtained from the use of all or any part of our Services or any of the Content will be
        accurate, complete, reliable or up-to-date; or (d) the quality of our Services or any
        Content purchased or obtained by you on or through our Services will meet your requirements
        and/or expectations.
      </p>
      <p>
        There are no conditions, warranties, representations or other terms, express or implied,
        that are binding on us. Any condition, warranty, representation or other term concerning the
        supply of our Services and the Content which might otherwise be implied into, or
        incorporated in, this SLA whether by statute, common law or otherwise, is hereby expressly
        excluded to the fullest extent permitted by law.
      </p>
      <p>
        To the maximum extent permitted by applicable law, our Services and any Content accessed,
        downloaded or otherwise obtained on or through the use of our Services, are used at your own
        discretion and risk. To the extent not prohibited by applicable law, we shall not be liable
        to you in contract, tort (including negligence), breach of statutory duty, or otherwise for
        any direct, indirect, special, consequential, exemplary, punitive or incidental losses and
        damages (including, without limitation, loss of goodwill, reputation, profit, revenue,
        savings, contract, business opportunity or commercial opportunity, data, costs of
        replacement goods, or loss or damage to data or computer or system) resulting from, arising
        out of or in connection with our failure to meet, achieve or maintain the Service Level, the
        use, inability to use, reliance on or any changes made to, our Services, any Content or any
        related services (whether with or without notice to you), even if we have been advised of
        the possibility of such losses and/or damages. In any event our aggregate liability shall be
        limited to, where applicable, any fees that you may have paid to us to use our Services or
        for our Services in the 12 months immediately before the breach. In the event of any loss or
        damage to data, your sole and exclusive remedy shall be for Optoma Group to use reasonable
        commercial endeavours to restore the lost or damaged data and Optoma Group shall not be
        responsible for any loss, destruction, alteration or disclosure of data, howsoever and by
        whosoever caused.
      </p>

      <Divider my={rem(30)} />
      <Text className={classes.copyright}>Copyright {currentYear} Optoma Corporation</Text>
    </AppShell>
  );
}
