import React from 'react';
import { AppShell, Divider, Text, rem } from '@mantine/core';
import { usePolicyStyles } from '../hooks/usePolicyStyles';
import { OptomaImage } from '../components/base/Image';

export default function EndUserLicenceAgreement() {
  const { classes } = usePolicyStyles();
  const currentYear = new Date().getFullYear();
  return (
    <AppShell className={classes.shell}>
      <OptomaImage className={classes.logo} />
      <Text className={classes.title}>End-user Licence Agreement</Text>
      <p className={classes.date}>Last Update: 3rd March, 2025</p>

      <p>
        This End-User License Agreement (this “<strong>EULA</strong>”) applies to business
        purchasers of a license(s) to use Optoma Management Suite (“<strong>OMS</strong>”).
      </p>

      <Text className={classes.subTitle}>Introduction</Text>
      <p>
        Please read this EULA carefully before purchasing a licence to use (the &quot;Licence&quot;)
        or accessing OMS as it constitutes a binding legal agreement between you and Optoma
        regarding your access and use of OMS.
      </p>
      <p>
        This EULA should be read in conjunction with our{' '}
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
        . Unless otherwise defined herein, capitalised terms in this EULA shall have the same
        meaning as those in the{' '}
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
        .{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Terms and Conditions
          </a>
        </strong>{' '}
        form part of this EULA. If there is an inconsistency between any of the provisions in the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/termsConditions">
            Terms and Conditions
          </a>
        </strong>{' '}
        and this EULA, the provisions in this EULA shall prevail.
      </p>

      <Text className={classes.subTitle}>Changes to this EULA</Text>
      <p>
        We may revise this EULA, from time to time without notice to you. It is your responsibility
        to review the terms and conditions regularly to check for any updates. By continuing to use
        OMS, you are indicating your agreement with the updated EULA. If the updated EULA is not
        acceptable to you, you should immediately stop using OMS.
      </p>

      <Text className={classes.subTitle}>Licence</Text>
      <p>
        A License may only be purchased through an Optoma-listed authorised seller (&quot;
        <strong>Authorised Reseller</strong>&quot;) in accordance with the terms and conditions of
        sale between you and such Authorised Reseller (the &quot;<strong>Purchase Agreement</strong>
        &quot;).
      </p>
      <p>
        Subject to this EULA and your purchasing a License through an Authorised Reseller, Optoma
        hereby grants to you and your Authorised Users a limited, revocable, non-exclusive,
        non-transferable, right to access and use OMS during the Term (as defined below).
        &quot;Authorised Users&quot; includes employees, agents, independent contractors and other
        users who you authorise to access and use OMS as determined by the Purchase Agreement.
      </p>

      <Text className={classes.subTitle}>Licence Term</Text>
      <p>
        The term of your Licence (the &quot;<strong>Term</strong>&quot;) is as set out in the
        Purchase Agreement and confirmed in the customer order acknowledgement form (the &quot;
        <strong>Order Acknowledgement Form</strong>&quot;) completed and submitted to us with/by
        your Authorised Reseller. The Licence shall commence on the date of activation of OMS.
        Unless otherwise terminated in accordance with this EULA, the Licence shall automatically
        expire and terminate after the last day of the Term, unless we receive confirmation of
        renewal.
      </p>
      <p>
        Once expired or terminated, you will not be able to use the Service (whichever is the
        earlier) of the Licence.
      </p>
      <p>
        <strong>
          Please note that our Authorised Reseller will require you to pay the licence fee in full,
          complete and sign the Order Acknowledgement Form and accept this EULA. We will only
          activate the Licence after we have successfully received the duly completed and signed
          Order Acknowledgement Form. You acknowledge and agree that we can refuse to activate the
          Licence without liability or refund to you if the Order Acknowledged Form is not duly
          completed, signed or submitted to us. You further acknowledge and agree that if you
          purchase the Licence through unauthorised source or channel, we have the right to refuse
          activation of the Licence or, if the Licence has been activated, we may immediately
          suspend or terminate the Licence, without notice and liability to you.
        </strong>
      </p>

      <Text className={classes.subTitle}>Fees and Payment</Text>
      <p>
        We will not charge you or collect any payment directly from you. Licenses may only be
        purchased from our Authorised Resellers, and payment may only be made through them.
      </p>
      <p>
        <strong>
          You acknowledge and agree that if we are informed by our Authorised Reseller that you have
          not paid the Licence in full, we have the right to refuse activation of the Licence or, if
          the Licence has been activated, immediately suspend or terminate the Licence, without
          notice and liability to you.
        </strong>
      </p>

      <Text className={classes.subTitle}>Cancellation and Refund</Text>
      <p>In any event, cancellation and refunds shall be managed in the Purchase Agreement.</p>

      <Text className={classes.subTitle}>Customer Data</Text>
      <p>
        Any data you and your Authorised Users input into OMS is referred to herein as Customer
        Data. You shall have sole responsibility for the legality, reliability, integrity, accuracy,
        completeness and quality of the Customer Data we receive. How we manage and process Customer
        Data can be found in our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>
        .
      </p>

      <Text className={classes.subTitle}>Your Personal Data</Text>
      <p>
        Where personal data, as defined by UK GDPR, is included in the Customer Data, it shall be
        managed in accordance with our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>{' '}
        and it is important that you read and understand this policy.
      </p>

      <Text className={classes.subTitle}>Your Obligations</Text>
      <p>You undertake and confirm that:</p>
      <ul>
        <li>
          you will nominate and authorise one or more Authorised Users to manage OMS and communicate
          with us (your “<strong>Administrator</strong>”);
        </li>
        <li>
          you or the Administrator shall provide all necessary information to the Authorised Users;
        </li>
        <li>
          the number of Authorised Users that you grant access to use OMS shall not exceed the
          number selected under the Licence that you have purchased from time to time;
        </li>
        <li>
          you shall supervise and control use of OMS and ensure OMS is used by the Authorised Users
          only in accordance with the terms of this EULA; and
        </li>
        <li>
          each Authorised User shall create and keep confidential a secure password for their use of
          OMS.
        </li>
      </ul>
      <p>You shall:</p>
      <ul>
        <li>
          provide us with all necessary co-operation and access to such information (including but
          not limited to Customer Data, security access information and configuration services) as
          may be required by us in order to provide OMS;
        </li>
        <li>
          without affecting your other obligations under this EULA, comply with all applicable laws
          and regulations with respect to your activities in relation to OMS and under this EULA;
        </li>
        <li>carry out all obligations set out in this EULA in a timely and efficient manner;</li>
        <li>
          without affecting your obligations under this EULA, comply with all applicable laws and
          regulations with respect to your activities in relation to the use of OMS;
        </li>
        <li>
          ensure that your Authorised Users use OMS and the Content in accordance with this EULA and
          shall be responsible for any Authorised User&apos;s breach of this EULA;
        </li>
        <li>
          obtain and maintain all necessary licences, consents, and permissions necessary for us,
          our contractors and agents to perform our obligations under this; and
        </li>
        <li>
          to the extent permitted by law, be solely responsible for procuring, maintaining and
          securing your network connections and telecommunication links from your systems to OMS and
          related data centres, and all problems, conditions, delays, delivery failures and all
          other loss or damage arising from or relating to your network connections or
          telecommunications links or caused by the internet.
        </li>
      </ul>

      <Text className={classes.subTitle}>Our obligations</Text>
      <p>
        Conditional on your compliance with this EULA, we shall, upon written confirmation received
        by the Authorised Reseller:
      </p>
      <ul>
        <li>activate the Licence;</li>
        <li>
          make available to you and the Authorised Users OMS in accordance with this EULA; and
        </li>
        <li>
          maintain service levels of OMS in accordance with the{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/serviceLevelAgreement">
              Optoma Management Suite Service Level Agreement
            </a>
          </strong>
          .
        </li>
      </ul>
      <p>
        In the event of any delays in your provision of information we request, we may adjust any
        agreed timetable or delivery schedule as reasonably necessary.
      </p>

      <Text className={classes.subTitle}>Termination</Text>
      <ul>
        <li>
          Without affecting any other right or remedy accrued at or prior to the date of termination
          or expiration of the License, Optoma Group may terminate the Licence with immediate effect
          and without notice or liability to you if we are advised by the Authorised Reseller that
          you have failed to pay any amount due for the Licence on the due date.
        </li>
        <li>
          Without affecting any other right or remedy existing at or prior to the date of
          termination or expiration of the License, either party may terminate the Licence with
          immediate effect by giving written notice to the other party if the other party commits a
          breach of any other provision of this EULA and (if such breach is remediable) fails to
          remedy that breach within a period of 14 days after being notified to do so;
        </li>
        <li>
          <p>On termination of the License for any reason:</p>
          <ul>
            <li>
              all rights and licences granted to you under this EULA shall immediately terminate and
              you shall immediately cease all access and use of OMS and our Content;
            </li>
            <li>
              you must immediately and permanently delete or disable interfaces to OMS from all
              computers, devices, equipment, websites, applications and software in your possession
              or under your control, and immediately destroy, delete or return to us (at our option)
              all copies of our Content then in your possession, custody or control;
            </li>
            <li>
              we may delete, destroy or otherwise dispose of any of the Customer Data in our
              possession and under our control unless we receive a written back-up request for a
              copy of the Customer Data within thirty (30) days of the effective date of
              termination. We shall use reasonable commercial endeavours to make the Customer Data
              available to you for export and/or back-up within 30 days of our receipt of your
              written request (the “Back-up Period”), provided that you have, at that time, paid to
              our Authorised Reseller all fees and charges outstanding at and resulting from
              termination or expiration of the Term (whether or not due at the date of termination
              or expiration of the Term (as the case may be)). After the expiration of the Back-up
              Period, we shall have no obligation to retain the Customer Data; and
            </li>
            <li>
              any rights, remedies, obligations or liabilities of the parties that have accrued up
              to the date of termination, including the right to claim damages in respect of any
              breach of this EULA shall not be affected or prejudiced.
            </li>
          </ul>
        </li>
      </ul>

      <Text className={classes.subTitle}>Force Majeure</Text>
      <p>
        Neither party shall be in breach of this EULA or otherwise liable for any failure or delay
        in the performance of its obligations if such delay or failure results from events,
        circumstances or causes beyond its reasonable control. The time for performance of such
        obligations shall be extended accordingly. If the period of delay or non-performance
        continues for more than three (3) months, the party not affected may terminate this
        agreement by giving one (1) month’s written notice to the affected party.
      </p>

      <Text className={classes.subTitle}>Warranties and Representations</Text>
      <p>You represent and warrant that:</p>
      <ul>
        <li>
          your Administrator has been duly authorised by you to manage OMS and communicate with us;
        </li>
        <li>
          before purchasing the Licence, our Authorised Reseller has explained to you that our
          Authorised Reseller has no authority to make any promises or commitments, or modify this
          EULA on behalf of Optoma Group; and
        </li>
        <li>the information in the Order Acknowledgement Form is true, complete and accurate.</li>
      </ul>

      <Text className={classes.subTitle}>Intellectual Property</Text>
      <p>
        OMS may only be licensed for use by you and your Authorised Users. Optoma remains the owners
        of OMS and our Content at all times. You acknowledge that all intellectual property rights
        in OMS and our Content anywhere in the world belong to us or our licensors, that rights in
        OMS and our Content are licensed (not sold) to you, and that you have no rights in, or to,
        OMS and our Content other than the right to use them in accordance with this EULA. You
        acknowledge that you have no right to have access to OMS and our Content in source code
        form.
      </p>

      <Text className={classes.subTitle}>Acknowledgement</Text>
      <p>You understand, acknowledge and agree that:</p>
      <ul>
        <li>
          if you purchase the Licence through an unauthorised source, or are in breach of this EULA,
          Optoma Group has the right to refuse activation of any Licence or, if the Licence has been
          activated, immediately suspend or terminate the Licence without notice, liability, refund
          and credit (if applicable) to you;
        </li>
        <li>
          cancellation of and refund are managed directly with the Authorised Reseller under the
          Purchase Agreement between you and our Authorised Reseller and our Authorised Reseller is
          solely responsible for the discharging of the contractual obligations in accordance with
          such Purchase;
        </li>
        <li>
          Optoma Group is not a party to any agreement between you and other parties including but
          not limited to our Authorised Reseller, and shall not be liable under such agreement;
        </li>
        <li>
          Optoma Group may suspend or terminate the Licence if our Authorised Reseller informs us to
          do so without notice and liability to you;
        </li>
        <li>
          termination of relationship between Optoma Group and our Authorised Reseller shall not
          affect the Licence during the Term, and the Licence Terms shall continue to apply;
        </li>
        <li>
          in the event Optoma Group has terminated the relationship with such Authorised Reseller,
          you may contact another Authorised Reseller in order to renew the Licence; and
        </li>
        <li>
          this EULA shall not prevent Optoma Group from entering into similar agreements with third
          parties, or from independently developing, using, selling or licensing documentation,
          products and/or services which are similar to those provided hereunder.
        </li>
      </ul>

      <Text className={classes.subTitle}>Disclaimers and Limitations of Liability</Text>
      <p>
        You accept responsibility for the selection of OMS and all the Content to achieve your
        intended results and acknowledge that OMS and all the Content have not been developed or
        designed to meet or support any individual requirements you have, including any particular
        cybersecurity requirements you might be subject to, or any regulated activity that you may
        be engaged in (“Regulated Activity”). If you use OMS or and the Content for any Regulated
        Activity, you use the Service and all the Content at your own risk. You agree to comply with
        any requirements that apply to such Regulated Activity from time to time (including in any
        jurisdiction in which you operate or where the Regulated Activity is undertaken) and to
        defend, indemnify and hold us harmless against any loss or damage (including regulatory
        fines or penalties) costs (including legal fees) and expenses which we may suffer or incur
        as a result of your breach.
      </p>
      <p>
        OMS and all the Content are provided on an &quot;as is&quot; and &quot;as available&quot;
        basis with all faults and without warranty of any kind, whether expressed or implied.
      </p>
      <p>
        We do not exclude or limit in any way our liability to you where it would be unlawful to do
        so. This includes liability for death or personal injury caused by our negligence and for
        fraud or fraudulent misrepresentation. To the maximum extent permitted by applicable law, we
        disclaim and exclude all conditions, warranties, representations or other terms of any kind,
        expressed or implied, including, without limitation, those of quality, merchantability,
        fitness for a particular purpose, reasonable care and skill, reasonable time, usage, course
        of dealing, and non-infringement with respect to OMS and all the Content, or that arise from
        a course of dealing, usage, or trade practice.
      </p>
      <p>
        We make no warranty, representation or promise that: (a) all or any part of OMS or any of
        the Content will meet your requirements or expectations; (b) all or any part of OMS or any
        of the Content will be available on an uninterrupted, timely, secure, vulnerability-free,
        virus-free or error-free basis; (c) the results that may be obtained from the use of all or
        any part of OMS or any of the Content will be accurate, complete, reliable or up-to-date; or
        (d) the quality of OMS or any Content purchased or obtained by you on or through OMS will
        meet your requirements and/or expectations.
      </p>
      <p>
        This EULA sets out the full extent of our obligations and liabilities in respect of the
        supply of the Service and the Content. Except as expressly stated in this EULA, there are no
        conditions, warranties, representations or other terms, express or implied, that are binding
        on us. Any condition, warranty, representation or other term concerning the supply of OMS
        and the Content which might otherwise be implied into, or incorporated in, this EULA whether
        by statute, common law or otherwise, is hereby expressly excluded to the fullest extent
        permitted by law.
      </p>
      <p>
        You acknowledge and agree that, to the maximum extent permitted by applicable law, OMS, and
        any Content accessed, downloaded or otherwise obtained on or through the use of OMS, are
        used at your own discretion and risk. to the extent not prohibited by applicable law, we
        shall not be liable to you in contract, tort (including negligence), breach of statutory
        duty, or otherwise for any direct, indirect, special, consequential, exemplary, punitive or
        incidental losses and damages (including, without limitation, loss of goodwill, reputation,
        profit, revenue, savings, contract, business opportunity or commercial opportunity, data,
        costs of replacement goods, or loss or damage to data or computer or system) resulting from,
        arising out of or in connection with the use, inability to use, reliance on or any changes
        made to, OMS, any Content or any related services (whether with or without notice to you),
        even if we have been advised of the possibility of such losses and/or damages. in any event
        our aggregate liability shall be limited to, where applicable, any fees that you may have
        paid to us to use OMS or for OMS in the 12 months immediately before the breach. In the
        event of any loss or damage to data, your sole and exclusive remedy shall be for Optoma
        Group to use reasonable commercial endeavours to restore the lost or damaged data and Optoma
        Group shall not be responsible for any loss, destruction, alteration or disclosure of data,
        howsoever and by whosoever caused.
      </p>

      <Text className={classes.subTitle}>Waiver</Text>
      <p>
        The failure, delay or omission of any member of Optoma Group to enforce or exercise any
        right, power or remedy provided by law or under this EULA at any time or for any period of
        time any of the provisions of this EULA shall not be construed as a waiver of such provision
        or the right, power or remedy thereafter to enforce each and every such provision, right,
        power and/or remedy nor shall it preclude or restrict any future exercise of that or any
        other provision, right, power or remedy. No single or partial enforcement or exercise of
        such provision, right, power or remedy shall preclude or restrict the further enforce or
        exercise of that or any other provision, right, power or remedy.
      </p>
      <p>
        You and Optoma Group agree that any proceedings to resolve claims, actions, disputes or
        controversies will be conducted on an individual basis and not in a class, consolidated, or
        representative action. This means that you and Optoma Group hereby agree to waive the right
        to participate as a plaintiff as a class member in any class action proceeding.
      </p>

      <Text className={classes.subTitle}>Headings</Text>
      <p>Headings are for convenience only and do not affect the interpretation of this EULA.</p>

      <Text className={classes.subTitle}>Entire Agreement</Text>
      <p>
        This EULA is intended by the parties as the final expression and the complete and exclusive
        statement, understanding and agreement between you and Optoma Group with respect to the use
        of OMS and the Content and supersedes and extinguishes any other prior or contemporaneous
        written or oral agreements, promises, assurances, warranties, representations,
        understandings, usages, course of dealings, undertakings and implications between the
        parties.
      </p>

      <Text className={classes.subTitle}>Severability</Text>
      <p>
        You have certain rights that cannot be restricted, limited or excluded by this EULA under
        applicable law. This EULA is in no way intended to restrict, limit or exclude those rights.
        If any part or provision of this EULA is or becomes invalid, illegal or unenforceable, the
        validity, legality and enforceability of any other provision of this Agreement shall not be
        affected and such part or provision may be modified to make this EULA as modified, valid,
        legal and enforceable. If such modification is not possible, the relevant part or provision
        of this EULA shall be deemed deleted. Any modification to or deletion of any part or
        provision of this EULA shall not affect the validity, legality and enforceability of the
        rest of this EULA.
      </p>

      <Text className={classes.subTitle}>Survival</Text>
      <p>
        In the event that, whichever is the earlier, your account or your use of OMS or the Content
        is expired or terminated for any reason, any licenses granted hereunder shall immediately
        terminate. For the avoidance of doubt, paragraphs headed “Introduction”, “Cancellation and
        Refund”, &quot;Customer Data&quot;, &quot;Your Personal Data&quot;, “Your Obligations”,
        “Termination”, “Warranties and Representations”, “Intellectual Property”, “Acknowledgement”,
        “Disclaimers and Limitations of Liability”, “Waiver”, “Headings”, “Entire Agreement”,
        “Severability”, “Survival”, “No Partnership or Agency”, “Third Party Rights”, “Governing
        Law” and &quot;Jurisdiction&quot; herein, as well as your obligations under the Privacy
        Policy shall survive any such expiration or termination.
      </p>

      <Text className={classes.subTitle}>No Partnership or Agency</Text>
      <p>
        Nothing in this EULA is intended to or shall operate to create a partnership between you and
        the Optoma Group, or authorise either party to act as agent for the other, and neither party
        shall have the authority to act in the name of or on behalf of or otherwise to bind the
        other in any way (including, but not limited to, the making of any representation or
        warranty, the assumption of any obligation or liability and the exercise of any right or
        power).
      </p>

      <Text className={classes.subTitle}>Third Party Rights</Text>
      <p>
        Any member of the Optoma Group may enforce this EULA under the UK Contracts (Rights of Third
        Parties) Act 1999 and no term of this EULA is enforceable under Contracts (Rights of Third
        Parties) Act 1999 by any other person who is not you, us or any member of Optoma Group.
      </p>

      <Text className={classes.subTitle}>Governing Law</Text>
      <p>
        This EULA, their subject matter and their formation, are governed by and interpreted in
        accordance with the laws of England and Wales.
      </p>

      <Text className={classes.subTitle}>Jurisdiction</Text>
      <p>
        You and we both irrevocably agree that the courts of England and Wales will have exclusive
        jurisdiction.
      </p>

      <Divider my={rem(30)} />
      <Text className={classes.copyright}>Copyright {currentYear} Optoma Corporation</Text>
    </AppShell>
  );
}
