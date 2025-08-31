import React from 'react';
import { AppShell, Divider, Text, rem } from '@mantine/core';
import { usePolicyStyles } from '../hooks/usePolicyStyles';
import { OptomaImage } from '../components/base/Image';

export default function TermsConditions() {
  const { classes } = usePolicyStyles();
  const currentYear = new Date().getFullYear();
  return (
    <AppShell className={classes.shell}>
      <OptomaImage className={classes.logo} />

      <Text className={classes.title}>Standard Terms and Conditions</Text>
      <p className={classes.date}>Last Update: 3rd March, 2025</p>
      <p>
        These Standard Terms and Conditions (these “<strong>Terms</strong>”) apply to business
        customers. including educational institutions (herein together referred to as “Customers”)
        that use Optoma software (i.e. Optoma Account Management (“<strong>My Account</strong>”),
        Optoma Management Suite (“<strong>OMS</strong>”) and Optoma Solution Suite (“
        <strong>OSS</strong>”), collectively, “Services”).
      </p>
      <p>
        <strong>
          PLEASE READ THESE TERMS CAREFULLY BEFORE USING OUR SERVICES OR THE CONTENT UPLOADED,
          POSTED OR PROVIDED ON OR THROUGH OUR SERVICES AS THESE TERMS AND CONDITIONS CONSTITUTE A
          BINDING AND ENFORCEABLE LEGAL CONTRACT BETWEEN OPTOMA (ITS AFFILIATED COMPANIES AND
          SUBSIDIARIES WORLDWIDE), AND YOU, IN RELATION TO THE USE OF OUR SERVICES AND THE CONTENT.
        </strong>
      </p>
      <p>
        Educational Institutions that use our Services must also read our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/specialTerms">
            Special Terms
          </a>
        </strong>{' '}
        and{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/directNotice">
            Direct Notice to Educational Institutions
          </a>
          .
        </strong>
      </p>
      <Text className={classes.subTitle}>Who We Are</Text>
      <p>
        Optoma Corporation (“<strong>Optoma</strong>”, or “<strong>we</strong>” or “
        <strong>our</strong>” or “<strong>us</strong>”, and together with its affiliates, “
        <strong>Optoma Group</strong>”) is a company incorporated in Taiwan.
      </p>

      <Text className={classes.subTitle}>Acceptance of these Terms</Text>
      <p>
        These Terms constitute an agreement between Optoma and you. By accessing, visiting or
        otherwise using our Services or the content (including, amongst other things, account
        management, resources, features, information, materials, data, messages, opinions,
        statements, advice, text, files, images, logos, designs, photographs, graphics, audio,
        videos, animations, sounds, database, works of authorship, documents, press releases,
        product data sheets, specifications, manuals, or other materials) (collectively, “
        <strong>Content</strong>”)), you acknowledge, confirm and agree that:
      </p>
      <ul>
        <li>
          you have read and accepted to be bound by and comply with these Terms, as updated from
          time to time;
        </li>
        <li>
          you will fully comply with all applicable laws and any other contractual terms which
          govern your use of our Services, the Content and any related interaction or transaction,
          including those specific laws applicable to you in your jurisdiction; and
        </li>
        <li>
          we may collect and process personal information that you provide in order to provide our
          Services and in accordance with our{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/privacy">
              Privacy Policy
            </a>
          </strong>
          .
        </li>
      </ul>
      <p>
        If you do not fully understand or agree to these Terms, you should immediately cease
        accessing, visiting or otherwise using our Services.
      </p>

      <Text className={classes.subTitle}>Changes to these Terms</Text>
      <p>
        We reserve the right to update these Terms from time to time, and it is your responsibility
        to monitor for any updates or changes.
      </p>
      <p>
        <strong>Account</strong>
      </p>
      <p>
        Some of our Services may be used without having an account, however, you may be required to
        create an account to gain access to, and use, certain Services or features, with or without
        fee.
      </p>
      <p>
        <strong>Using OMS or OSS</strong>
      </p>
      <p>
        <em>Administrator Account</em>
      </p>
      <p>
        If you are a Customer that uses, purchases or plans to purchase our Services, you shall
        identify one of your employees to be the Services administrator (“Administrator”), who needs
        to create an Administrator Account. The Administrator is thereafter also responsible for
        creating and managing any User Accounts (see below). The information provided by the
        Administrator during the registration process (and throughout the use of the Services) must
        be truthful, complete and accurate. Passwords created for all accounts should be unique, and
        not be used on other sites or third party applications.
      </p>
      <p>
        <em>User Account</em>
      </p>
      <p>
        We understand that you may authorise other individuals (for example employees or students)
        to access and benefit from the Services (“<strong>Authorised Users</strong>”).
      </p>
      <p>
        <em>License</em>
      </p>
      <p>
        Optoma grants the Customer a limited, revocable, non-assignable, non-exclusive and
        non-sublicensable right to use our Services and create an account subject to [the
        subscription/other right you have acquired]. You agree that you will never disclose, or
        provide access to your account, profile, username or password to a third party or entity, at
        any time.
      </p>
      <p>
        You shall manage and control the Administrator and User Accounts. You agree and undertake to
        use all reasonable endeavours to prevent any unauthorised access to, or use of, the
        accounts, our Services and/or Content.
      </p>
      <p>
        If in our reasonable opinion you have failed to comply with these Terms or other additional
        terms, or your conduct causes damages to another user, a third party or any member of the
        Optoma Group, we may, at our sole discretion and without prior notice, liability or refund
        to you, disable, suspend, terminate or block your access to the Services.
      </p>
      <p>
        If you become aware of or suspect that anyone other than you knows your account
        identification code or password or there has been unauthorised access to, or use of, your
        account, our Services and/or Content or any other breach in security, you must notify us
        immediately at myaccount@optoma.com.
      </p>

      <Text className={classes.subTitle}>Fees</Text>
      <p>
        Certain Services are subject to the payment of fees (“<strong>Paid Services</strong>”).
      </p>

      <Text className={classes.subTitle}>Additional Terms Applicable to Specific Services</Text>
      <p>
        Additional terms and conditions (“Additional Terms”) are applicable to the specific
        Services, and you are responsible for being aware of and adhering to these Additional Terms,
        found via the links below.
      </p>
      <ul>
        <li>
          <strong>
            <a target="_blank" rel="noreferrer" href="/endUserLicenceAgreement">
              Optoma Management Suite (OMS) End-User Licence Agreement – Paid Services
            </a>
          </strong>
        </li>
        <li>
          <strong>
            <a target="_blank" rel="noreferrer" href="/specialTerms">
              Optoma Solutions Suite (OSS ) – Special Terms for for Educational Institutions
            </a>
          </strong>
        </li>
      </ul>

      <Text className={classes.subTitle}>Your Personal Information</Text>
      <p>
        In providing our Services, we may need to process personal data. We take matters of personal
        privacy seriously, and will only use personal data as set out in our{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>
      </p>
      <p>
        <em>Third-Party Websites</em>
      </p>
      <p>
        Please note that personal information may be collected by third parties when you leave our
        Services or access to third-party sites through either our Services or the Content. You are
        responsible for being aware of and reading their Privacy Policy, which outlines how they
        manage and process personal data. We encourage you to read and understand their policies
        before using them, and this, on a regular basis.
      </p>

      <Text className={classes.subTitle}>Our Content</Text>
      <p>
        Our Services contain Content owned by and/or licensed to us that is protected by
        intellectual property and copyright laws and treaties around the world (“
        <strong>Our Content</strong>”). Unlicensed use or copying of Our Content is therefore
        forbidden without our clear and prior written consent.
      </p>

      <Text className={classes.subTitle}>Use of Our Content</Text>
      <p>
        We grant you a limited, revocable, non-assignable, non-exclusive and non-sublicensable right
        to view and use Our Content and Services solely for your personal, informational,
        non-commercial use. Although we give you permission to use our Services and Our Content, we
        retain any and all of our intellectual property rights.
      </p>
      <p>
        You may not modify, alter, distribute, sell, lease, reverse engineer or extract the source
        code of any part of Our Content or Services, including but not limited to illustrations,
        photographs, video or audio sequences or graphics separate to any accompanying text.
      </p>
      <p>
        If you reproduce Our Content, our status (and that of any identified contributors) as the
        authors, owners or licensees of Our Content must always be acknowledged.
      </p>
      <p>
        You may not use any part of Our Content for commercial purposes without first obtaining a
        licence to do so from us or our licensors.
      </p>
      <p>
        If you are in breach of these Terms, we have the sole discretion to stop providing the
        Services to you.
      </p>

      <Text className={classes.subTitle}>Reservation of Rights</Text>
      <p>
        All rights, title and interest not expressly granted with respect to our Services and Our
        Content are reserved.
      </p>

      <Text className={classes.subTitle}>Your Content</Text>
      <p>
        Our Services may contain features that allow you to upload, post, create Content (“
        <strong>Your Content</strong>”) or collaborate with other users of our Services.
      </p>
      <p>
        If you are an Authorised User and have concerns regarding Your Content, please contact your
        organisation or educational institution. If your organisation or educational institution is
        unable to resolve the issue, please contact us at myaccount@optoma.com.
      </p>

      <Text className={classes.subTitle}>Warranties and Representations</Text>
      <p>You warrant and represent that:</p>
      <ul>
        <li>
          where required by law, you have provided all necessary information (including but not
          limited to these Terms and{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/privacy">
              Privacy Policy
            </a>
          </strong>{' '}
          ) to your Authorised Users.
        </li>
        <li>
          where required by law, you shall obtain the necessary consent to create user accounts for
          your Authorised Users;
        </li>
        <li>all registration information you submit is truthful, complete and accurate;</li>
        <li>you are the owner or licensee of Your Content;</li>
        <li>
          you have the right and authority to upload, post or otherwise provide Your Content and
          grant to us these rights and licences;
        </li>
        <li>
          Your Content does not violate or infringe or promote the violation or infringement of
          another person’s rights, including intellectual property rights; and
        </li>
        <li>
          all moral rights in Your Content have been waived to the maximum extent permitted by
          applicable law.
        </li>
      </ul>
      <p>
        You further agree and warrant that the manner in which you use all or any part of our
        Services, the Content or Your Content will not:
      </p>
      <ul>
        <li>violate any applicable laws, regulations, rules and codes;</li>
        <li>be false, misleading or unlawful, or constitute a breach of these Terms;</li>
        <li>
          incite or promote violence or terrorist offences, solicit any person to participate in
          terrorist activities, provide instruction on any method or technique for committing a
          terrorist offence or threaten to commit a terrorist offence;
        </li>
        <li>be obscene or depict sexually explicit images;</li>
        <li>
          be discriminatory, defamatory, derogatory, threatening, stalking, defrauding, degrading or
          harassing or constitutes a personal attack;
        </li>
        <li>
          advertise, promote, endorse, or market, directly or indirectly, any third party commercial
          products, services, solutions or other technologies;
        </li>
        <li>
          invade or breach another person’s privacy or include copies of or transmit another
          person’s confidential, sensitive or personal information;
        </li>
        <li>
          contain or introduce any viruses, trojans, worms, logic bombs or other components that are
          malicious or technologically harmful;
        </li>
        <li>
          damage, disable, overburden, or impair any part of our Services, the Content, accounts,
          computer systems or networks;
        </li>
        <li>
          gain unauthorised access to, or attack, abuse, interfere with, intercept, disrupt, or
          exploit, any part of our Services, the Content, accounts, computer systems, database,
          server or networks via any means including, without limitation, a denial-of-service
          attack, a distributed denial-of service attack, spamming, using bots or scripts or
          malware;
        </li>
        <li>
          disrupt, interfere with, circumvent, disable or otherwise violate the security of any part
          of our Services, the Content, accounts, computer systems, database, servers or networks;
        </li>
        <li>
          except as may be allowed by any applicable law which is incapable of exclusion by
          agreement and except to the extent expressly permitted under this agreement (a) attempt to
          copy, modify, duplicate, create derivative works from, frame, mirror, republish, download,
          display, transmit, or distribute all or any portion of our Services and/or Content (as
          applicable) in any form or media or by any means, or (b) attempt to de-compile, reverse
          compile, disassemble, reverse engineer or otherwise reduce to human-perceivable form all
          or any part of our Services and/or Content;
        </li>
        <li>
          access all or any part of our Services and/or Content in order to build a product or
          service which competes with our Services and/or Content;
        </li>
        <li>
          license, sell, rent, lease, transfer, assign, distribute, display, disclose, or otherwise
          commercially exploit, or otherwise make our Services and/or Content available to any third
          party except Authorised Users;
        </li>
        <li>
          attempt to obtain, or assist third parties in obtaining, access to our Services and/or
          Content, other than as provided under these Terms;
        </li>
        <li>
          attempt to do, or authorise, permit, enables aid, promote, induce, incite, instigate or
          encourage any third party to do, any of the above.
        </li>
      </ul>

      <p>
        You acknowledge that, to the maximum extent permitted by applicable law and regulation , we
        have the right, in our sole discretion, with or without prior notice to you, and without
        liability, to:
      </p>
      <ul>
        <li>retain, reject, remove or delete any of Your Content;</li>
        <li>
          restrict, suspend, or terminate your access to any or all of our Services or any of the
          Content (including Our Content and Your Content);
        </li>
        <li>
          cease to provide and maintain any or all of our Services and the Content at any time, for
          any or no reason;
        </li>
        <li>
          disclose your identity to any third party who is claiming that any of Your Content
          constitutes or is alleged to constitute a violation of their intellectual property rights
          or of their right to privacy; and/or
        </li>
        <li>
          report you to the relevant authorities and act under the fullest extent of applicable laws
          and cooperate with those authorities if Your Content is intended or designed to cause harm
          or you have committed or are alleged to have committed a breach of law or criminal offence
          under relevant laws.
        </li>
      </ul>

      <p>You acknowledge that:</p>
      <ul>
        <li>
          we have no obligation to monitor your access to or use of our Services, or to review,
          edit, or delete any of Our Content and Your Content), but we have the right to do so for
          the purpose of operating or providing our Services, to ensure your compliance with these
          Terms, or to comply with applicable law or the order or requirement of a court,
          administrative agency or other governmental body; and
        </li>
        <li>
          we assume no liability or responsibility for any action or omission regarding any Content
          or performance or non-performance of the activities of any user or third party.
        </li>
      </ul>

      <Text className={classes.subTitle}>Third Party Disputes</Text>
      <p>
        Any dispute you (including, without limitation, your employer, your employee or your service
        provider) have with any third party resulting from, in connection with or arising out of
        your use of our Services is directly between you and such third party, and you irrevocably
        release Optoma Group and its directors, officers, subsidiaries, affiliates, agents and
        employees from any and all claims, actions, demands, liabilities, damages (actual and
        consequential), losses or expenses (including reasonable attorneys’, legal advisers’ or
        accounting fees and costs) of every kind and nature, known and unknown, resulting from, in
        connection with or arising out of such disputes.
      </p>

      <Text className={classes.subTitle}>Indemnity</Text>
      <p>To the maximum extent permitted by applicable law, you hereby agree:</p>
      <ul>
        <li>
          that you will be liable to us and indemnify us for any breach of the warranties given
          under these Terms (This means you will be responsible for any loss or damage we suffer as
          a result of your breach of warranty); and
        </li>
        <li>
          to indemnify and hold harmless any member of Optoma Group, its officers, directors,
          employees, contractors and agents from and against any and all claims, actions (including
          actions by government authorities), demands, liabilities, damages (actual and
          consequential), losses or expenses (including reasonable attorneys&apos;, legal
          advisers&apos; or accounting fees and costs) of every kind and nature, known and unknown,
          resulting from, in connection with or arising out of You Content, your unlawful use of our
          Services or Our Content, your violation of these Terms or any additional rules, guidelines
          or terms and conditions, your breach of any warranty, your misrepresentation, or your
          violation or infringement of any third party rights, including intellectual property
          rights.
        </li>
      </ul>

      <Text className={classes.subTitle}>Complain and Report</Text>
      <p>
        If you become aware of any misuse of our Services or any Content, or if you wish to complain
        about any other matters, please contact us immediately at myaccount@optoma.com.
      </p>

      <Text className={classes.subTitle}>Confidentiality</Text>
      <p>
        <strong>Confidential Information</strong> means all confidential information (however
        recorded or preserved) disclosed by a party or its employees, officers, contractors,
        subcontractors, representatives and advisers (collectively, &quot;
        <strong>Representatives</strong>&quot;) to the other party and that party&apos;s
        Representatives, including but not limited to:
      </p>
      <ul>
        <li>any agreement entered into in connection with our Services;</li>
        <li>
          any information that would be regarded as confidential by a reasonable business person
          relating to:
          <ul>
            <li>
              the business, assets, affairs, customers, clients, suppliers, plans, intentions, or
              market opportunities of the disclosing party (or of any member of the group of
              companies to which the disclosing party belongs; and
            </li>
            <li>
              the operations, processes, product information, know-how, designs, trade secrets or
              software of the disclosing party (or of any member of the group of companies to which
              the disclosing party belongs); and
            </li>
          </ul>
        </li>
        <li>
          any information developed by the parties in the course of carrying out these Terms and the
          parties agree that details of our Services, and the results of any performance tests of
          our Services, shall constitute our Confidential Information.
        </li>
      </ul>
      <p>This section shall not apply to any Confidential Information that:</p>
      <ul>
        <li>
          is or becomes generally available to the public (other than as a result of its disclosure
          by the receiving party or its Representatives in breach of this clause);
        </li>
        <li>
          was available to the receiving party on a non-confidential basis before disclosure by the
          disclosing party;
        </li>
        <li>
          was, is or becomes available to the receiving party on a non-confidential basis from a
          person who, to the receiving party&apos;s knowledge, is not bound by a confidentiality
          agreement with the disclosing party or otherwise prohibited from disclosing the
          information to the receiving party;
        </li>
        <li>the parties agree, in writing, is not confidential or may be disclosed; or</li>
        <li>
          is developed by or for the receiving party independently of the information disclosed by
          the disclosing party.
        </li>
      </ul>
      <p>
        Each party shall keep the other party&apos;s Confidential Information secret and
        confidential and shall not:
      </p>
      <ul>
        <li>
          use such Confidential Information except for the purpose of exercising or performing its
          rights and obligations under or in connection with these Terms or our{' '}
          <strong>
            <a target="_blank" rel="noreferrer" href="/privacy">
              Privacy Policy
            </a>
          </strong>{' '}
          (&quot;Permitted Purpose&quot;); or
        </li>
        <li>
          disclose such Confidential Information in whole or in part to any third party, except as
          expressly permitted by these Terms.
        </li>
      </ul>
      <p>
        A party may disclose the other party&apos;s Confidential Information to those of its
        Representatives who need to know such Confidential Information for the Permitted Purpose,
        provided that:
      </p>
      <ul>
        <li>
          it informs such Representatives of the confidential nature of the Confidential Information
          before disclosure; and
        </li>
        <li>
          at all times, it is responsible for such Representatives&apos; compliance with the
          confidentiality obligations set out in this section.
        </li>
      </ul>
      <p>
        A party may disclose Confidential Information to the extent such Confidential Information is
        required to be disclosed by law, by any governmental or other regulatory authority
        (including, without limitation, any relevant securities exchanges or by a court or other
        authority of competent jurisdiction) provided that, to the extent it is legally permitted to
        do so, it gives the other party as much notice of such disclosure as possible and, where
        notice of disclosure is not prohibited and is given, it takes into account the reasonable
        requests of the other party in relation to the content of such disclosure.
      </p>
      <p>
        A party may, provided that it has reasonable grounds to believe that the other party is, or
        is connected with a person who is, on an applicable sanction list, or is involved in
        activity that may constitute a criminal offence under applicable laws (including but not
        limited to laws relating to bribery, money laundering, and terrorism ), disclose
        Confidential Information to the relevant authority without first informing the other party
        of such disclosure.
      </p>
      <p>
        Each party reserves all rights in its Confidential Information. No rights or obligations in
        respect of a party’s Confidential Information other than those expressly stated in these
        Terms are granted to the other party, or to be implied from these Terms.
      </p>
      <p>
        No party shall make, or permit any person to make, any public announcement concerning these
        Terms without the prior written consent of the other parties (such consent not to be
        unreasonably withheld or delayed), except as required by law, any governmental or regulatory
        authority (including, without limitation, any relevant securities exchange), any court or
        other authority of competent jurisdiction.
      </p>
      <p>
        The receiving party agrees that a breach of this section may result in irreparable harm to
        the disclosing party, and therefore the disclosing party will be entitled to seek
        appropriate equitable relief (including but not limited to injunctive relief and specific
        performance) in addition to any other remedy.
      </p>
      <p>
        Except as expressly stated in these Terms, no party makes any express or implied warranty or
        representation concerning its Confidential Information.
      </p>

      <Text className={classes.subTitle}>Intellectual Property Rights</Text>
      <p>
        You acknowledge and agree that we and/or our licensors, at all times, own all intellectual
        property rights in the Services and the Content. Except as expressly stated herein, these
        Terms do not grant you or any user any rights to, under or in, any patents, copyright,
        database right, trade secrets, trade names, logos, service marks trademarks (whether
        registered or unregistered), or any other rights or licences in respect of our Services or
        the Content, and you are not permitted to use any of these without the prior written consent
        of Optoma Group and/or our licensors.
      </p>
      <p>
        If you submit any feedback to Optoma Group regarding our Service or our Content, Optoma
        Group may use such feedback for any purpose without any compensation or obligation to you
        provided such use does not violate section headed &quot;Confidentiality&quot;.
      </p>

      <Text className={classes.subTitle}>Vulnerabilities, Bugs or Viruses</Text>
      <p>
        We do not guarantee that our Services and the Content will be secure or free from
        vulnerabilities, bugs or viruses.
      </p>
      <p>
        You are responsible for configuring your information technology, computer programmes and
        platforms to access our Services and any of the Content. You should use your own virus
        protection software.
      </p>

      <Text className={classes.subTitle}>Non-reliance</Text>
      <p>
        The Content is provided for general information only. It is not intended to amount to advice
        on which you should rely. You must obtain professional or specialist advice before taking,
        or refraining from, any action on the basis of any of the Content.
      </p>
      <p>
        Although we make reasonable efforts to update the information on our Services, we make no
        representations, warranties or guarantees, whether express or implied, that the information
        on our Services or the Content is accurate, complete or up to date.
      </p>

      <Text className={classes.subTitle}>Third Party Links</Text>
      <p>
        Our Services and the Content may contain links to other sites, plug-ins, applications,
        platforms, portals, products, services (including, without limitation, the payment for the
        Paid Services), information, content, materials and resources provided by third parties
        (&quot;<strong>Third-Party Services</strong>&quot;). We provide these links merely as a
        convenience and encourage you to read their terms and conditions, privacy policy, cookie
        policy and all other relevant information of the Third-Party Services that you visit or use
        when you leave our Site.
      </p>

      <p>You acknowledge, confirm and agree that:</p>
      <ul>
        <li>
          the inclusion of the Third-Party Service links does not imply and should not be
          interpreted as approval or endorsement by Optoma Group of the services you may obtain from
          them;
        </li>
        <li>
          the access to any other sites linked to our Services or the Content is solely at your own
          risk and you bear all risks associated with the access to, and use of, the Third Party
          Services and any content provided by or through the Third Party Services;
        </li>
        <li>
          the use of the Third Party Services may be subject to policies (including cookie and
          privacy policies) and terms and conditions, which you should review and understand before
          using;
        </li>
        <li>
          Optoma Group shall not be a party to, or in any way be responsible for monitoring any
          interaction or transaction between you and any Third Party Services;
        </li>
        <li>
          Optoma Group has no control over and makes no representation, warranty or commitment
          regarding the Third Party Services;
        </li>
        <li>
          Optoma Group is not responsible for the accuracy of content or reliability of any of the
          Third-Party Services,
        </li>
        <li>
          Optoma Group shall have no liability or obligation whatsoever in relation to the content
          or use of, or correspondence with, any such Third Party Services, or any transactions
          completed, or contract entered into by you and any such third party; and
        </li>
        <li>
          Optoma Group shall not be in any way liable for any losses and direct or indirect damages
          suffered by you in connection with or arising out of any of the Third Party Services.
        </li>
      </ul>

      <Text className={classes.subTitle}>Rules about Linking to our Services</Text>
      <p>
        You shall not create a link to any part of our Services or the Content without our prior
        written consent. If you wish to link to our Services or make any use of the Content on our
        Services, please contact us at myaccount@optoma.com.
      </p>

      <Text className={classes.subTitle}>Disclaimers and Limitations of Liability</Text>
      <p>
        Our Services and the Content are provided on an &quot;as is&quot; and &quot;as
        available&quot; basis with all faults and without warranty of any kind, whether expressed or
        implied.
      </p>
      <p>
        We do not exclude or limit in any way our liability to you where it would be unlawful to do
        so. This includes liability for death or personal injury caused by our negligence and for
        fraud or fraudulent misrepresentation. To the maximum extent permitted by applicable law, we
        disclaim and exclude all conditions, warranties, representations or other terms of any kind,
        expressed or implied, including, without limitation, those of quality, merchantability,
        fitness for a particular purpose, reasonable care and skill, reasonable time, usage, course
        of dealing, and non-infringement with respect to our Services and all the Content, or that
        arise from a course of dealing, usage, or trade practice.
      </p>
      <p>
        We make no warranty, representation or promise that: (a) all or any part of our Services or
        any of the Content will meet your requirements or expectations; (b) all or any part of our
        Services or any of the Content will be available on an uninterrupted, timely, secure,
        vulnerability-free, virus-free or error-free basis; (c) the results that may be obtained
        from the use of all or any part of our Services or any of the Content will be accurate,
        complete, reliable or up-to-date; or (d) the quality of our Services or any Content
        purchased or obtained by you on or through our Services will meet your requirements and/or
        expectations.
      </p>
      <p>
        You acknowledge and agree that, to the maximum extent permitted by applicable law, our
        Services, and any Content accessed, downloaded or otherwise obtained on or through the use
        of our Services, are used at your own discretion and risk. To the extent not prohibited by
        applicable law, we shall not be liable to you in contract, tort (including negligence),
        breach of statutory duty, or otherwise for any direct, indirect, special, consequential,
        exemplary, punitive or incidental losses and damages (including, without limitation, loss of
        goodwill, reputation, profit, revenue, savings, contract, business opportunity or commercial
        opportunity, data, costs of replacement goods, or loss or damage to data or computer or
        system) resulting from, arising out of or in connection with the use, inability to use,
        reliance on or any changes made to, our Services, any Content or any related services
        (whether with or without notice to you), even if we have been advised of the possibility of
        such losses and/or damages. In any event our aggregate liability shall be limited to, where
        applicable, any fees that you may have paid to us to use our Services or for our Services in
        the 12 months immediately before the breach. In the event of any loss or damage to data,
        your sole and exclusive remedy shall be for Optoma Group to use reasonable commercial
        endeavours to restore the lost or damaged data and Optoma Group shall not be responsible for
        any loss, destruction, alteration or disclosure of data, howsoever and by whosoever caused.
      </p>
      <p>
        Should there be any conflict or inconsistency between these disclaimers and limitations and
        the disclaimers and limitations for a specific area of our Services or our Content, the
        latter shall prevail.
      </p>

      <Text className={classes.subTitle}>Force Majeure</Text>
      <p>
        Neither party shall be in breach of these Terms or otherwise liable for any failure or delay
        in the performance of its obligations if such delay or failure results from events,
        circumstances or causes beyond its reasonable control. The time for performance of such
        obligations shall be extended accordingly. If the period of delay or non-performance
        continues for three (3) months, either party may terminate the Services by giving one (1)
        month&apos;s notice to the affected party.
      </p>

      <Text className={classes.subTitle}>Waiver</Text>
      <p>
        The failure, delay or omission of any member of Optoma Group to enforce or exercise any
        right, power or remedy provided by law or under these Terms, at any time, shall not be
        construed as a waiver of such right, power or remedy, nor shall it preclude or restrict any
        future exercise of that right, power or remedy. No single or partial enforcement or exercise
        of such right, power or remedy shall preclude or restrict the further enforcement or
        exercise of that or any other right, power or remedy granted by law or under these Terms.
      </p>
      <p>
        You and Optoma Group agree that any proceedings to resolve claims, actions, disputes or
        controversies will be conducted on an individual basis and not in a class, consolidated, or
        representative action. This means that you and Optoma Group hereby agree to waive the right
        to participate as a plaintiff as a class member in any class action proceeding.
      </p>

      <Text className={classes.subTitle}>Severability</Text>
      <p>
        You have certain rights that cannot be restricted, limited or excluded by these Terms under
        applicable law. These Terms are in no way intended to restrict, limit or exclude those
        rights.
      </p>
      <p>
        If any part or provision of these Terms is or becomes invalid, illegal or unenforceable, the
        validity, legality and enforceability of any other provision of this Agreement shall not be
        affected and such part or provision may be modified to make these Terms as modified, valid,
        legal and enforceable. If such modification is not possible, the relevant part or provision
        of these Terms shall be deemed deleted. Any modification to or deletion of any part or
        provision of these Terms shall not affect the validity, legality and enforceability of the
        rest of these Terms.
      </p>

      <Text className={classes.subTitle}>Survival</Text>
      <p>
        In the event that, your account or your use of our Services expires or is terminated for any
        reason (whichever is the earlier), any licenses granted hereunder shall immediately
        terminate. For the avoidance of doubt, paragraphs headed &quot;Who We Are&quot;,
        &quot;Fees&quot;, &quot;Additional Terms Applicable to Paid Services&quot;, &quot;Your
        Personal Information&quot;, &quot;Our Content&quot;, &quot;Warranties and
        Representations&quot;, &quot;Third Party Disputes&quot;, &quot;Indemnity&quot;,
        &quot;Confidentiality&quot;, &quot;Intellectual Property Rights&quot;, &quot;Third Party
        Links&quot;, &quot;Rules about Linking to our Services&quot;, &quot;Disclaimers and
        Limitations of Liability&quot;, &quot;Waiver&quot;, &quot;Headings&quot;, &quot;Entire
        Agreement&quot;, &quot;Severability&quot;, &quot;Survival&quot;, &quot;No partnership or
        agency&quot;, &quot;Third Party Rights&quot;, &quot;Governing Law&quot; and
        &quot;Jurisdiction&quot; herein, as well as your obligations under the{' '}
        <strong>
          <a target="_blank" rel="noreferrer" href="/privacy">
            Privacy Policy
          </a>
        </strong>{' '}
        shall survive any such expiration or termination.
      </p>

      <Text className={classes.subTitle}>No partnership or agency</Text>
      <p>
        Nothing in these Terms is intended to or shall operate to create a partnership between you
        and Optoma Group, or authorise either party to act as agent for the other, and neither party
        shall have the authority to act in the name or on behalf of or otherwise to bind the other
        in any way (including, but not limited to, the making of any representation or warranty, the
        assumption of any obligation or liability and the exercise of any right or power).
      </p>

      <Text className={classes.subTitle}>Governing Law</Text>
      <p>These Terms are governed by and interpreted in accordance with the laws of Taiwan.</p>

      <Text className={classes.subTitle}>Jurisdiction</Text>
      <p>
        You and we both irrevocably agree that the Taipei District Court of Taiwan will have
        exclusive jurisdiction.
      </p>

      <Divider my={rem(30)} />
      <Text className={classes.copyright}>Copyright {currentYear} Optoma Corporation</Text>
    </AppShell>
  );
}
