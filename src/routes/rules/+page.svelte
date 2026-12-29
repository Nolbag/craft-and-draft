<script lang="ts">
  import Card from "#lib/ui/Card.svelte";
  import Heading from "#lib/ui/Heading.svelte";
</script>

<!-- The league's agreed wording. Change it only when the league agrees a change. -->
<Heading title="Agreed rules" />

<Card title="League format" icon="fa-list-ol">
  <div class="content">
    <p>
      The Craft and Draft Pyramid is made up of two divisions - Premier and Championship. Buy in
      before play at an agreed fee of 35 euro per person. Agreed on 17.08.26
    </p>
    <ul>
      <li>League winners prize: 200 euro</li>
      <li>Second place: 60 euro</li>
      <li>Champions League win 60 euro</li>
      <li>Cup win 20 euro</li>
    </ul>
    <p>
      Bottom 2 in the Premier are relegated. Top two placed teams in the Championship are promoted.
    </p>
    <p>
      Leagues are set as head to head. Transactions are open but collusion relating to these is not
      allowed and results in 9 point deduction for players involved.
    </p>
  </div>
</Card>

<Card title="Champions League" icon="fa-star">
  <div class="content">
    <p>
      The Champions League takes place from Gameweek 4. Each player will play against all of the
      other players across the two divisions over the next 15 weeks. A league table tracks progress.
      3 points for a win, 1 for a draw. After this players are ranked by the number of points they
      win.
    </p>
    <p>
      If players are tied on points at the end of the league phase they are separated by the points
      scored during the tournament matches.
    </p>
    <p>
      The top 8 sides progress to the knock out stages. These are two legged games. 1st v 8th, 2nd v
      7th, 3rd v 6th, 4th v 5th. A full breakdown of the tournament and the weeks involved and
      number of fixtures is available in the <a href="/champions-league">Champions League tab</a>.
    </p>
    <p>The semi-finals and final are 4 legged games with the possibility of extra time.</p>
    <p>
      In a two (or more) legged game, if player A scores 45 points and player B scores 33 points.
      Player A wins that gameweek 1-0. The second leg follows the same rules. If player A wins again
      they win the tie 2-0. If player B wins the score becomes 1-1 and the game gets an additional
      gameweek.
    </p>
    <p>
      If the players draw on any game week both score 1-1. If the score remains tied at the end of
      the game week the result is determined by points scored.
    </p>
  </div>
</Card>

<Card title="Cup format" icon="fa-trophy">
  <p>
    The cup is an open draw where players play head to head each week to eliminate one another.
    Round 1 is mid season.
  </p>
</Card>

<Card title="Total blooper points league" icon="fa-poop">
  <p>
    This league awards the worst player in the pyramid as it tracks the total points scored by each
    player in the league and places the worst scoring player at the top. This is not a head to head
    league.
  </p>
</Card>
